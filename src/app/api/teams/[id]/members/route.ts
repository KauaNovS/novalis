import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { canManageTeamMember } from '@/lib/tenant-scope.mjs';

// POST - Adiciona um membro à equipe (atualiza teamId do usuário)
async function POSTHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const currentUser = await getUserFromRequest(req);
  if (!currentUser) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const { id: teamId } = await params;
  const { userId } = await req.json();

  if (typeof userId !== 'string' || !userId) {
    return NextResponse.json({ error: 'userId é obrigatório' }, { status: 400 });
  }

  // Verifica se o usuário atual tem permissão (admin ou líder da equipe)
  const team = await prisma.team.findUnique({ where: { id: teamId }, include: { leader: { select: { id: true, organizationId: true } } } });
  if (!team) {
    return NextResponse.json({ error: 'Equipe não encontrada' }, { status: 404 });
  }

  if (!canManageTeamMember(currentUser, team, team.leader.organizationId, currentUser.organizationId)) {
    return NextResponse.json({ error: 'Sem permissão para gerenciar esta equipe' }, { status: 403 });
  }

  const targetUser = await prisma.user.findFirst({
    where: { id: userId, active: true },
    select: { id: true, organizationId: true, teamId: true },
  });
  if (!targetUser || !canManageTeamMember(currentUser, team, team.leader.organizationId, targetUser.organizationId)) {
    return NextResponse.json({ error: 'Usuário não encontrado para esta equipe' }, { status: 404 });
  }
  if (targetUser.teamId && targetUser.teamId !== teamId && currentUser.role !== 'MASTER') {
    return NextResponse.json({ error: 'O usuário já está associado a outra equipe' }, { status: 409 });
  }

  const membershipUpdate = await prisma.user.updateMany({
    where: {
      id: userId,
      active: true,
      ...(currentUser.role === 'MASTER' ? {} : { organizationId: team.leader.organizationId }),
      ...(currentUser.role === 'MASTER' ? {} : { OR: [{ teamId: null }, { teamId }] }),
    },
    data: { teamId },
  });
  if (!membershipUpdate.count) return NextResponse.json({ error: 'O vínculo mudou; atualize a tela e tente novamente' }, { status: 409 });
  const updatedUser = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, teamId: true } });

  return NextResponse.json(updatedUser);
}

// DELETE - Remove um membro da equipe (define teamId = null)
async function DELETEHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const currentUser = await getUserFromRequest(req);
  if (!currentUser) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const { id: teamId } = await params;
  const { userId } = await req.json();
  if (typeof userId !== 'string' || !userId) {
    return NextResponse.json({ error: 'userId é obrigatório' }, { status: 400 });
  }

  const team = await prisma.team.findUnique({ where: { id: teamId }, include: { leader: { select: { id: true, organizationId: true } } } });
  if (!team) {
    return NextResponse.json({ error: 'Equipe não encontrada' }, { status: 404 });
  }

  if (!canManageTeamMember(currentUser, team, team.leader.organizationId, currentUser.organizationId)) {
    return NextResponse.json({ error: 'Sem permissão para gerenciar esta equipe' }, { status: 403 });
  }

  const targetUser = await prisma.user.findFirst({
    where: { id: userId, teamId },
    select: { id: true, organizationId: true },
  });
  if (!targetUser || !canManageTeamMember(currentUser, team, team.leader.organizationId, targetUser.organizationId)) {
    return NextResponse.json({ error: 'Membro não encontrado nesta equipe' }, { status: 404 });
  }

  await prisma.user.updateMany({
    where: {
      id: userId,
      teamId,
      ...(currentUser.role === 'MASTER' ? {} : { organizationId: team.leader.organizationId }),
    },
    data: { teamId: null },
  });

  return NextResponse.json({ message: 'Membro removido' });
}

export const POST = withUserAuth(POSTHandler);
export const DELETE = withUserAuth(DELETEHandler);
