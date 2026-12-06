import { withRoles } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

async function GETHandler(req: NextRequest) {
  try {
    const partners = await prisma.partnerCompany.findMany({
      select: {
        id: true, name: true, email: true, document: true, active: true, createdAt: true,
        projects: { select: { id: true, name: true, description: true, status: true, createdAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(partners);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao carregar parceiros' }, { status: 500 });
  }
}

async function POSTHandler(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, document } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Nome, email e senha são obrigatórios' }, { status: 400 });
    }

    const exists = await prisma.partnerCompany.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 });
    }

    if (password.length < 12) return NextResponse.json({ error: 'A senha deve ter ao menos 12 caracteres' }, { status: 400 });
    const hashed = await bcrypt.hash(password, 12);
    const partner = await prisma.partnerCompany.create({
      data: {
        name,
        email,
        password: hashed,
        document: document || null,
        active: false,
      },
    });

    return NextResponse.json(partner, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao criar parceiro' }, { status: 500 });
  }
}

export const GET = withRoles(['MASTER'], GETHandler);
export const POST = withRoles(['MASTER'], POSTHandler);
