import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import identity from '@/lib/identity-documents.cjs';
import { matchesVerificationCode } from '@/lib/identity-verification';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'verify-contact-change', 10, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });

  try {
    const body = await req.json();
    const channel = body.channel === 'EMAIL' ? 'EMAIL_CHANGE' : body.channel === 'PHONE' ? 'PHONE_CHANGE' : '';
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    if (!channel || !/^\d{6}$/.test(code)) return NextResponse.json({ error: 'Informe o canal e o código de 6 dígitos.' }, { status: 400 });
    const now = new Date();
    const challenge = await prisma.verificationChallenge.findFirst({
      where: { userId: user.id, channel, consumedAt: null, expiresAt: { gt: now }, attempts: { lt: 5 } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, tokenHash: true, destinationEncrypted: true },
    });
    if (!challenge?.destinationEncrypted) return NextResponse.json({ error: 'Código inválido ou expirado.' }, { status: 400 });
    const attempt = await prisma.verificationChallenge.updateMany({ where: { id: challenge.id, consumedAt: null, attempts: { lt: 5 } }, data: { attempts: { increment: 1 } } });
    if (attempt.count !== 1 || !matchesVerificationCode(user.id, channel, code, challenge.tokenHash)) {
      return NextResponse.json({ error: 'Código inválido ou expirado.' }, { status: 400 });
    }
    const destination = identity.decryptIdentity(challenge.destinationEncrypted);
    const result = await prisma.$transaction(async (tx) => {
      const consumed = await tx.verificationChallenge.updateMany({ where: { id: challenge.id, consumedAt: null, expiresAt: { gt: now } }, data: { consumedAt: now } });
      if (consumed.count !== 1) return false;
      if (channel === 'EMAIL_CHANGE') {
        const conflict = await tx.user.findFirst({ where: { email: destination, NOT: { id: user.id } }, select: { id: true } });
        if (conflict) return false;
        await tx.user.update({ where: { id: user.id }, data: { email: destination, emailVerifiedAt: now } });
      } else {
        await tx.user.update({ where: { id: user.id }, data: { phone: destination, phoneVerifiedAt: now } });
      }
      return true;
    });
    if (!result) return NextResponse.json({ error: 'Não foi possível atualizar este contato. Solicite um novo código.' }, { status: 409 });
    return NextResponse.json({ success: true, message: 'Contato confirmado e atualizado.' });
  } catch {
    return NextResponse.json({ error: 'Não foi possível confirmar o contato agora.' }, { status: 500 });
  }
}
