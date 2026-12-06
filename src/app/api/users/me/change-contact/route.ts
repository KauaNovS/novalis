import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import identity from '@/lib/identity-documents.cjs';
import { createVerificationCode, hashVerificationCode, sendIdentityCode, type IdentityChannel } from '@/lib/identity-verification';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'change-contact', 5, 60 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });

  try {
    const body = await req.json();
    const channel = body.channel as IdentityChannel;
    const currentPassword = body.currentPassword;
    if (!['EMAIL', 'PHONE'].includes(channel) || typeof currentPassword !== 'string') {
      return NextResponse.json({ error: 'Informe o tipo de contato e sua senha atual.' }, { status: 400 });
    }
    const account = await prisma.user.findUnique({ where: { id: user.id }, select: { password: true } });
    if (!account || !(await bcrypt.compare(currentPassword, account.password))) {
      return NextResponse.json({ error: 'Senha atual incorreta.' }, { status: 400 });
    }

    const destination = channel === 'EMAIL'
      ? (typeof body.email === 'string' ? body.email.trim().toLowerCase() : '')
      : (typeof body.phone === 'string' ? identity.normalizeBrazilianPhone(body.phone) : null);
    if (!destination || (channel === 'EMAIL' && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(destination) || destination.length > 254))) {
      return NextResponse.json({ error: 'Informe um e-mail ou celular válido.' }, { status: 400 });
    }
    if (channel === 'EMAIL' && destination === user.email) return NextResponse.json({ error: 'Este já é o e-mail atual.' }, { status: 400 });
    if (channel === 'EMAIL' && await prisma.user.findUnique({ where: { email: destination }, select: { id: true } })) {
      return NextResponse.json({ error: 'Não foi possível usar esse e-mail.' }, { status: 409 });
    }

    const code = createVerificationCode();
    const challengeChannel = channel === 'EMAIL' ? 'EMAIL_CHANGE' : 'PHONE_CHANGE';
    const now = new Date();
    await prisma.$transaction([
      prisma.verificationChallenge.updateMany({ where: { userId: user.id, channel: challengeChannel, consumedAt: null }, data: { consumedAt: now } }),
      prisma.verificationChallenge.create({
        data: {
          userId: user.id,
          channel: challengeChannel,
          tokenHash: hashVerificationCode(user.id, challengeChannel, code),
          destinationEncrypted: identity.encryptIdentity(destination),
          destinationHash: identity.hashIdentity(`${channel.toLowerCase()}:${destination}`),
          expiresAt: new Date(now.getTime() + 10 * 60 * 1000),
        },
      }),
    ]);
    const sent = await sendIdentityCode(channel, destination, code).catch(() => false);
    if (!sent) return NextResponse.json({ error: 'O envio deste canal ainda não está configurado.' }, { status: 503 });
    return NextResponse.json({ success: true, channel, message: 'Enviamos um código para confirmar o novo contato.' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'Não foi possível usar esse contato.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Não foi possível iniciar a alteração agora.' }, { status: 500 });
  }
}
