import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import { matchesVerificationCode, type IdentityChannel } from '@/lib/identity-verification';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'verify-identity', 10, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });

  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const channel = body.channel as IdentityChannel;
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    if (!email || !['EMAIL', 'PHONE'].includes(channel) || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: 'Informe o e-mail, canal e código de 6 dígitos.' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, identityStatus: true, emailVerifiedAt: true, phoneVerifiedAt: true } });
    if (!user) return NextResponse.json({ error: 'Código inválido ou expirado.' }, { status: 400 });
    const now = new Date();
    const challenge = await prisma.verificationChallenge.findFirst({
      where: { userId: user.id, channel, consumedAt: null, expiresAt: { gt: now }, attempts: { lt: 5 } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, tokenHash: true },
    });
    if (!challenge) return NextResponse.json({ error: 'Código inválido ou expirado. Solicite um novo código.' }, { status: 400 });
    const attempt = await prisma.verificationChallenge.updateMany({ where: { id: challenge.id, consumedAt: null, attempts: { lt: 5 } }, data: { attempts: { increment: 1 } } });
    if (attempt.count !== 1 || !matchesVerificationCode(user.id, channel, code, challenge.tokenHash)) {
      return NextResponse.json({ error: 'Código inválido ou expirado.' }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const consumed = await tx.verificationChallenge.updateMany({ where: { id: challenge.id, consumedAt: null, expiresAt: { gt: now } }, data: { consumedAt: now } });
      if (consumed.count !== 1) return null;
      const current = await tx.user.findUnique({ where: { id: user.id }, select: { emailVerifiedAt: true, phoneVerifiedAt: true } });
      if (!current) return null;
      const emailVerifiedAt = channel === 'EMAIL' ? now : current.emailVerifiedAt;
      const phoneVerifiedAt = channel === 'PHONE' ? now : current.phoneVerifiedAt;
      await tx.user.update({
        where: { id: user.id },
        data: {
          ...(channel === 'EMAIL' ? { emailVerifiedAt: now } : { phoneVerifiedAt: now }),
          identityStatus: emailVerifiedAt && phoneVerifiedAt ? 'VERIFIED' : user.identityStatus === 'LEGACY' ? 'LEGACY' : 'PENDING',
        },
      });
      return { emailVerified: Boolean(emailVerifiedAt), phoneVerified: Boolean(phoneVerifiedAt) };
    });
    if (!result) return NextResponse.json({ error: 'Código já utilizado. Solicite outro.' }, { status: 400 });
    return NextResponse.json({ success: true, ...result, accessReady: result.emailVerified && result.phoneVerified });
  } catch {
    return NextResponse.json({ error: 'Não foi possível validar o código agora.' }, { status: 500 });
  }
}
