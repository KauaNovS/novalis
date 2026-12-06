import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import identity from '@/lib/identity-documents.cjs';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'professional-profile', 5, 60 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });

  try {
    const body = await req.json();
    const creci = typeof body.creci === 'string' ? body.creci : '';
    const region = typeof body.region === 'string' ? body.region : '';
    const normalized = identity.normalizeCreci(creci, region);
    if (!normalized) return NextResponse.json({ error: 'Informe um CRECI com número válido e a UF de registro.' }, { status: 400 });
    const person = await prisma.user.findUnique({ where: { id: user.id }, select: { identityStatus: true, emailVerifiedAt: true, phoneVerifiedAt: true, cpfHash: true } });
    if (!person?.cpfHash || (person.identityStatus === 'PENDING' && (!person.emailVerifiedAt || !person.phoneVerifiedAt))) {
      return NextResponse.json({ error: 'Confirme seu e-mail, celular e CPF antes de solicitar o perfil profissional.' }, { status: 403 });
    }
    const existing = await prisma.professionalProfile.findUnique({ where: { userId: user.id }, select: { status: true } });
    if (existing?.status === 'VERIFIED') return NextResponse.json({ error: 'Seu CRECI já foi verificado. Fale com o suporte para alterar o registro.' }, { status: 409 });
    const creciHash = identity.hashIdentity(`creci:${normalized.region}:${normalized.number}`);
    const profile = await prisma.professionalProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, creciEncrypted: identity.encryptIdentity(normalized.number), creciHash, region: normalized.region, status: 'PENDING' },
      update: { creciEncrypted: identity.encryptIdentity(normalized.number), creciHash, region: normalized.region, status: 'PENDING', submittedAt: new Date(), verifiedAt: null, reviewedById: null, reviewNote: null },
      select: { id: true, region: true, status: true, submittedAt: true },
    });
    return NextResponse.json({ profile, message: 'Solicitação recebida. O acesso de corretor será liberado após a conferência do CRECI.' }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'Este CRECI já está vinculado a uma conta.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Não foi possível enviar a solicitação agora.' }, { status: 500 });
  }
}
