import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { PARTNER_SESSION_COOKIE, signPartnerToken } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'partner-login', 10, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  try {
    const { email: rawEmail, password } = await req.json();
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
    if (!email || !password) return NextResponse.json({ error: 'Email e senha são obrigatórios' }, { status: 400 });

    const company = await prisma.partnerCompany.findUnique({ where: { email } });
    if (!company || !company.active) return NextResponse.json({ error: 'E-mail ou senha inválidos' }, { status: 401 });

    const valid = await bcrypt.compare(password, company.password);
    if (!valid) return NextResponse.json({ error: 'E-mail ou senha inválidos' }, { status: 401 });

    const token = signPartnerToken({ partnerId: company.id, email: company.email });

    const response = NextResponse.json({ company: { id: company.id, name: company.name, email: company.email } });
    response.cookies.set(PARTNER_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 8 * 60 * 60,
    });
    return response;
  } catch {
    return NextResponse.json({ error: 'Não foi possível autenticar agora' }, { status: 500 });
  }
}
