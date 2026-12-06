import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import { createVerificationCode, hashVerificationCode, sendIdentityCode, type IdentityChannel } from '@/lib/identity-verification';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'resend-identity-code', 5, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const channel = body.channel as IdentityChannel;
    if (!email || !['EMAIL', 'PHONE'].includes(channel)) return NextResponse.json({ error: 'Solicitação inválida.' }, { status: 400 });
    const generic = { success: true, message: 'Se houver uma confirmação pendente, um novo código será enviado.' };
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, phone: true, emailVerifiedAt: true, phoneVerifiedAt: true } });
    if (!user || (channel === 'EMAIL' ? user.emailVerifiedAt : user.phoneVerifiedAt)) return NextResponse.json(generic);
    const destination = channel === 'EMAIL' ? email : user.phone;
    if (!destination) return NextResponse.json(generic);

    const code = createVerificationCode();
    const now = new Date();
    await prisma.$transaction([
      prisma.verificationChallenge.updateMany({ where: { userId: user.id, channel, consumedAt: null }, data: { consumedAt: now } }),
      prisma.verificationChallenge.create({ data: { userId: user.id, channel, tokenHash: hashVerificationCode(user.id, channel, code), expiresAt: new Date(now.getTime() + 10 * 60 * 1000) } }),
    ]);
    const sent = await sendIdentityCode(channel, destination, code).catch(() => false);
    if (!sent) return NextResponse.json({ error: 'O envio deste canal ainda não está configurado.' }, { status: 503 });
    return NextResponse.json(generic);
  } catch {
    return NextResponse.json({ error: 'Não foi possível reenviar o código agora.' }, { status: 500 });
  }
}
