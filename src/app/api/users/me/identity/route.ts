import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import identity from '@/lib/identity-documents.cjs';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'identity-document', 3, 24 * 60 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente amanhã.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  try {
    const body = await req.json();
    const cpf = typeof body.cpf === 'string' ? identity.normalizeCpf(body.cpf) : null;
    if (!cpf || typeof body.currentPassword !== 'string') return NextResponse.json({ error: 'Informe um CPF válido e a senha atual.' }, { status: 400 });
    const account = await prisma.user.findUnique({ where: { id: user.id }, select: { password: true, cpfHash: true } });
    if (!account || !(await bcrypt.compare(body.currentPassword, account.password))) return NextResponse.json({ error: 'Senha atual incorreta.' }, { status: 400 });
    if (account.cpfHash) return NextResponse.json({ error: 'O CPF já está vinculado a esta conta. Para corrigir, fale com o suporte.' }, { status: 409 });
    const cpfHash = identity.hashIdentity(`cpf:${cpf}`);
    await prisma.user.update({ where: { id: user.id }, data: { cpfHash, cpfEncrypted: identity.encryptIdentity(cpf), dataProcessingConsentAt: new Date() } });
    return NextResponse.json({ success: true, message: 'CPF protegido e vinculado à sua conta.' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return NextResponse.json({ error: 'Não foi possível vincular este CPF.' }, { status: 409 });
    return NextResponse.json({ error: 'Não foi possível atualizar seus dados agora.' }, { status: 500 });
  }
}
