import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { addXP } from '@/lib/gamification';
import { signUserToken, USER_SESSION_COOKIE } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'login', 10, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  try {
    const { email: rawEmail, password } = await req.json();
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email e senha são obrigatórios' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.active) {
      return NextResponse.json({ error: 'E-mail ou senha inválidos' }, { status: 401 });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return NextResponse.json({ error: 'E-mail ou senha inválidos' }, { status: 401 });
    }

    if (user.identityStatus === 'PENDING' && (!user.emailVerifiedAt || !user.phoneVerifiedAt)) {
      return NextResponse.json({ error: 'Confirme seu e-mail e celular para concluir o acesso.', verificationRequired: true }, { status: 403 });
    }

    const token = signUserToken({ userId: user.id, email: user.email, role: user.role });

    await addXP(user.id, 'login_daily').catch(() => undefined);

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
    response.cookies.set(USER_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 8 * 60 * 60,
    });
    return response;
  } catch (error: any) {
    console.error('Falha na autenticação.');
    return NextResponse.json({ error: 'Não foi possível autenticar agora' }, { status: 500 });
  }
}
