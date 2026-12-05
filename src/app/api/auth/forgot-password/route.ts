import { randomBytes, createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';

const genericResponse = () => NextResponse.json({ success: true, message: 'Se o e-mail estiver cadastrado, enviaremos as instruções.' });

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'forgot-password', 5, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!apiKey || !from || !appUrl) return NextResponse.json({ error: 'Recuperação por e-mail não está configurada.' }, { status: 503 });

  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email || email.length > 254) return genericResponse();
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true, active: true } });
    if (!user || !user.active) return genericResponse();
    const token = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await prisma.$transaction([
      prisma.passwordResetToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: new Date() } }),
      prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash, expiresAt } }),
    ]);

    const resetUrl = new URL('/reset-password', appUrl);
    resetUrl.searchParams.set('token', token);
    const sent = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from,
          to: [user.email],
          subject: 'Redefinição de senha da Novalis',
          html: `<p>Use o link abaixo para redefinir sua senha. Ele expira em 30 minutos e só pode ser usado uma vez.</p><p><a href="${resetUrl.toString()}">Redefinir senha</a></p>`,
        }),
    });
    if (!sent.ok) await prisma.passwordResetToken.updateMany({ where: { tokenHash, usedAt: null }, data: { usedAt: new Date() } });
    return genericResponse();
  } catch {
    return genericResponse();
  }
}
