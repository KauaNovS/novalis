import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'reset-password', 10, 60 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  try {
    const { token, newPassword } = await req.json();
    if (typeof token !== 'string' || token.length < 32 || token.length > 128 || typeof newPassword !== 'string' || newPassword.length < 12 || newPassword.length > 128) {
      return NextResponse.json({ error: 'Link inválido ou expirado, ou senha fora dos critérios.' }, { status: 400 });
    }
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const now = new Date();
    const record = await prisma.passwordResetToken.findFirst({ where: { tokenHash, usedAt: null, expiresAt: { gt: now } }, select: { id: true, userId: true } });
    if (!record) return NextResponse.json({ error: 'Link inválido ou expirado, ou senha fora dos critérios.' }, { status: 400 });
    const hashed = await bcrypt.hash(newPassword, 12);
    const consumed = await prisma.$transaction(async (tx) => {
      const result = await tx.passwordResetToken.updateMany({ where: { id: record.id, usedAt: null, expiresAt: { gt: now } }, data: { usedAt: now } });
      if (result.count !== 1) return false;
      await tx.user.update({ where: { id: record.userId }, data: { password: hashed } });
      await tx.passwordResetToken.updateMany({ where: { userId: record.userId, usedAt: null }, data: { usedAt: now } });
      return true;
    });
    if (!consumed) return NextResponse.json({ error: 'Link inválido ou expirado, ou senha fora dos critérios.' }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Não foi possível redefinir a senha agora.' }, { status: 500 });
  }
}
