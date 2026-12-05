import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

async function GETHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
  return NextResponse.json(user);
}

async function PUTHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

  try {
    const body = await req.json();
    const data: { name?: string; email?: string; phone?: string | null; avatar?: string | null; password?: string } = {};
    if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim();
    if (typeof body.email === 'string' && body.email.trim()) data.email = body.email.trim().toLowerCase();
    if (typeof body.phone === 'string' || body.phone === null) data.phone = body.phone;
    if (typeof body.avatar === 'string' || body.avatar === null) data.avatar = body.avatar;

    if (body.currentPassword || body.newPassword) {
      if (typeof body.currentPassword !== 'string' || typeof body.newPassword !== 'string' || body.newPassword.length < 12) {
        return NextResponse.json({ error: 'A nova senha precisa ter pelo menos 12 caracteres e a senha atual é obrigatória' }, { status: 400 });
      }
      const current = await prisma.user.findUnique({ where: { id: user.id }, select: { password: true } });
      if (!current || !(await bcrypt.compare(body.currentPassword, current.password))) {
        return NextResponse.json({ error: 'Senha atual incorreta' }, { status: 400 });
      }
      data.password = await bcrypt.hash(body.newPassword, 12);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data,
      select: { id: true, name: true, email: true, phone: true, role: true, organizationId: true },
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Não foi possível atualizar o perfil' }, { status: 400 });
  }
}

export const GET = withUserAuth(GETHandler);
export const PUT = withUserAuth(PUTHandler);
