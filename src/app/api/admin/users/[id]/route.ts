import { withRoles } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';

async function PUTHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const currentUser = await getUserFromRequest(req);
  if (!currentUser || currentUser.role !== 'MASTER') {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const { role, permissions, teamId, userType, organizationId } = body;

  const validRoles = new Set(['MASTER', 'ADMIN', 'MANAGER', 'BROKER', 'PARTNER_ADMIN', 'CLIENT']);
  if (role !== undefined && (typeof role !== 'string' || !validRoles.has(role))) {
    return NextResponse.json({ error: 'Papel inválido' }, { status: 400 });
  }
  if (role === 'BROKER') {
    const verifiedProfile = await prisma.professionalProfile.findFirst({ where: { userId: id, status: 'VERIFIED', verifiedAt: { not: null } }, select: { id: true } });
    if (!verifiedProfile) return NextResponse.json({ error: 'O perfil de corretor só pode ser liberado após a verificação do CRECI.' }, { status: 409 });
  }
  if (organizationId !== undefined && organizationId !== null) {
    if (typeof organizationId !== 'string') return NextResponse.json({ error: 'Organização inválida' }, { status: 400 });
    const organization = await prisma.organization.findUnique({ where: { id: organizationId }, select: { id: true } });
    if (!organization) return NextResponse.json({ error: 'Organização não encontrada' }, { status: 400 });
  }
  if (teamId !== undefined && teamId !== null && typeof teamId !== 'string') {
    return NextResponse.json({ error: 'Equipe inválida' }, { status: 400 });
  }
  if (permissions !== undefined && (!Array.isArray(permissions) || permissions.some((permission) => typeof permission !== 'string'))) {
    return NextResponse.json({ error: 'Permissões inválidas' }, { status: 400 });
  }
  if (teamId) {
    const assignedOrganizationId = organizationId !== undefined
      ? organizationId
      : (await prisma.user.findUnique({ where: { id }, select: { organizationId: true } }))?.organizationId;
    if (!assignedOrganizationId) return NextResponse.json({ error: 'A equipe precisa pertencer a uma organização' }, { status: 400 });
    const team = await prisma.team.findFirst({
      where: { id: teamId, leader: { organizationId: assignedOrganizationId } },
      select: { id: true },
    });
    if (!team) return NextResponse.json({ error: 'A equipe não pertence à organização informada' }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      role,
      userType,
      ...(permissions !== undefined ? { permissions: JSON.stringify(permissions) } : {}),
      teamId: teamId || null,
      organizationId: organizationId || null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      userType: true,
      permissions: true,
      teamId: true,
      organizationId: true,
      organization: {
        select: { id: true, name: true, type: true },
      },
    },
  });

  return NextResponse.json(updated);
}

export const PUT = withRoles(['MASTER'], PUTHandler);
