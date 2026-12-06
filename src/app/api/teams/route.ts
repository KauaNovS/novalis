import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { hasApprovedOrganizationRole } from '@/lib/organization-access';

async function GETHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  const memberships = await prisma.organizationMembership.findMany({ where: { userId: user.id, status: 'APPROVED', organization: { type: 'AGENCY', active: true, verificationStatus: 'APPROVED' } }, select: { organizationId: true, role: true } });
  const managedOrganizationIds = memberships.filter((membership) => ['OWNER', 'ADMIN'].includes(membership.role)).map((membership) => membership.organizationId);
  const teams = await prisma.team.findMany({
    where: user.role === 'MASTER' ? {} : { OR: [{ leaderId: user.id }, { members: { some: { id: user.id } } }, { organizationId: { in: managedOrganizationIds } }] },
    include: { organization: { select: { id: true, name: true } }, leader: { select: { id: true, name: true, email: true } }, members: { select: { id: true, name: true, userType: true } } },
    orderBy: { name: 'asc' },
  });
  return NextResponse.json(teams);
}

async function POSTHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  try {
    const body = await req.json();
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
    const organizationId = typeof body.organizationId === 'string' ? body.organizationId : '';
    const leaderId = typeof body.leaderId === 'string' ? body.leaderId : user.id;
    if (name.length < 2 || !organizationId || !leaderId) return NextResponse.json({ error: 'Nome, imobiliária e gerente responsável são obrigatórios.' }, { status: 400 });
    if (user.role !== 'MASTER' && !(await hasApprovedOrganizationRole(user.id, organizationId, ['OWNER', 'ADMIN', 'SALES_MANAGER']))) return NextResponse.json({ error: 'Somente a administração ou um gerente de vendas da imobiliária pode criar equipes.' }, { status: 403 });
    const organization = await prisma.organization.findFirst({ where: { id: organizationId, type: 'AGENCY', active: true, verificationStatus: 'APPROVED' }, select: { id: true } });
    if (!organization) return NextResponse.json({ error: 'A imobiliária precisa estar aprovada para criar equipes.' }, { status: 409 });
    const leader = await prisma.organizationMembership.findFirst({ where: { organizationId, userId: leaderId, status: 'APPROVED', role: { in: ['OWNER', 'ADMIN', 'SALES_MANAGER'] } }, select: { id: true } });
    if (!leader) return NextResponse.json({ error: 'O gerente responsável precisa ter vínculo aprovado com a mesma imobiliária.' }, { status: 400 });
    if (user.role !== 'MASTER' && user.id !== leaderId && !(await hasApprovedOrganizationRole(user.id, organizationId, ['OWNER', 'ADMIN']))) return NextResponse.json({ error: 'Gerentes de vendas só podem criar equipes sob sua própria liderança.' }, { status: 403 });
    const team = await prisma.team.create({ data: { name, leaderId, organizationId }, include: { organization: { select: { id: true, name: true } }, leader: { select: { id: true, name: true, email: true } }, members: { select: { id: true, name: true, userType: true } } } });
    return NextResponse.json(team, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Não foi possível criar a equipe. Verifique se já existe uma equipe com esse nome.' }, { status: 409 });
  }
}

export const GET = withUserAuth(GETHandler);
export const POST = withUserAuth(POSTHandler);
