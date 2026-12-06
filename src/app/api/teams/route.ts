import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { teamMembershipWhere } from '@/lib/tenant-scope.mjs';

// GET - Lista todas as equipes com líder e membros
async function GETHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const teams = await prisma.team.findMany({
    where: teamMembershipWhere(user),
    include: {
      leader: { select: { id: true, name: true, email: true } },
      members: { select: { id: true, name: true, email: true, userType: true } },
    },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json(teams);
}

// POST - Cria uma nova equipe
async function POSTHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user || user.role !== 'MASTER') {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const { name, leaderId } = await req.json();
  if (!name || !leaderId) {
    return NextResponse.json({ error: 'Nome e líder são obrigatórios' }, { status: 400 });
  }

  const leader = await prisma.user.findFirst({
    where: { id: leaderId, active: true, organizationId: { not: null } },
    select: { id: true },
  });
  if (!leader) return NextResponse.json({ error: 'O líder precisa ser um usuário ativo vinculado a uma organização' }, { status: 400 });

  const team = await prisma.team.create({
    data: {
      name,
      leaderId,
    },
    include: {
      leader: { select: { id: true, name: true, email: true } },
      members: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json(team, { status: 201 });
}

export const GET = withUserAuth(GETHandler);
export const POST = withUserAuth(POSTHandler);
