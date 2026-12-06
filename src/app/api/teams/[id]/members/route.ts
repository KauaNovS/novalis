import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { hasApprovedOrganizationRole } from '@/lib/organization-access';

async function membershipChange(req: NextRequest, params: Promise<{ id: string }>, method: 'ADD' | 'REMOVE') {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  const { id } = await params;
  const team = await prisma.team.findUnique({ where: { id }, select: { id: true, organizationId: true, leaderId: true } });
  if (!team?.organizationId) return NextResponse.json({ error: 'Equipe não vinculada a uma imobiliária.' }, { status: 409 });
  const isOrganizationAdmin = await hasApprovedOrganizationRole(user.id, team.organizationId, ['OWNER', 'ADMIN']);
  const isSalesManager = await hasApprovedOrganizationRole(user.id, team.organizationId, ['SALES_MANAGER']);
  if (user.role !== 'MASTER' && !isOrganizationAdmin && !isSalesManager) return NextResponse.json({ error: 'Somente a gestão aprovada da imobiliária pode alterar as equipes.' }, { status: 403 });
  if (user.role !== 'MASTER' && isSalesManager && !isOrganizationAdmin && user.id !== team.leaderId) return NextResponse.json({ error: 'Gerentes de vendas só podem gerenciar a própria equipe.' }, { status: 403 });
  let body: { userId?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Corpo inválido.' }, { status: 400 }); }
  const userId = typeof body.userId === 'string' ? body.userId : '';
  if (!userId) return NextResponse.json({ error: 'userId é obrigatório.' }, { status: 400 });
  if (method === 'ADD') {
    const membership = await prisma.organizationMembership.findFirst({ where: { organizationId: team.organizationId, userId, status: 'APPROVED', role: { in: ['BROKER', 'BDR', 'SALES_MANAGER'] }, organization: { type: 'AGENCY', active: true, verificationStatus: 'APPROVED' } }, select: { id: true, userId: true } });
    if (!membership) return NextResponse.json({ error: 'Corretor, BDR ou gerente precisa ter vínculo aprovado com a mesma imobiliária. BDRs são criados pela imobiliária.' }, { status: 404 });
    const alreadyMember = await prisma.team.findFirst({ where: { id, members: { some: { id: userId } } }, select: { id: true } });
    if (alreadyMember) return NextResponse.json({ error: 'A pessoa já participa desta equipe.' }, { status: 409 });
    const [updated] = await prisma.$transaction([
      prisma.team.update({ where: { id }, data: { members: { connect: { id: userId } } }, select: { id: true } }),
      prisma.user.updateMany({ where: { id: userId, teamId: null }, data: { teamId: id } }),
    ]);
    return NextResponse.json({ success: true, teamId: updated.id, userId });
  }
  const isMember = await prisma.team.findFirst({ where: { id, members: { some: { id: userId } } }, select: { id: true } });
  if (!isMember) return NextResponse.json({ error: 'A pessoa não participa desta equipe.' }, { status: 404 });
  await prisma.$transaction([
    prisma.team.update({ where: { id }, data: { members: { disconnect: { id: userId } } } }),
    prisma.user.updateMany({ where: { id: userId, teamId: id }, data: { teamId: null } }),
  ]);
  return NextResponse.json({ success: true, removed: true });
}

async function POSTHandler(req: NextRequest, context: { params: Promise<{ id: string }> }) { return membershipChange(req, context.params, 'ADD'); }
async function DELETEHandler(req: NextRequest, context: { params: Promise<{ id: string }> }) { return membershipChange(req, context.params, 'REMOVE'); }

export const POST = withUserAuth(POSTHandler);
export const DELETE = withUserAuth(DELETEHandler);
