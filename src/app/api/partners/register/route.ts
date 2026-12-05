import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(req, 'partner-register', 5, 60 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  try {
    const { name, email: rawEmail, password, document } = await req.json();
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Dados incompletos' }, { status: 400 });
    }
    if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
      return NextResponse.json({ error: 'A senha deve ter entre 12 e 128 caracteres' }, { status: 400 });
    }
    const existing = await prisma.partnerCompany.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 });

    const hashed = await bcrypt.hash(password, 12);
    const company = await prisma.partnerCompany.create({
      data: { name, email, password: hashed, document, active: false },
    });
    return NextResponse.json({ id: company.id, name: company.name }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Não foi possível registrar a empresa parceira agora' }, { status: 500 });
  }
}
