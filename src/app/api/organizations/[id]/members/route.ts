import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { canManageOrganization, getApprovedOrganizationMembership } from '@/lib/organization-access';
import { canInviteOrganizationRole } from '@/lib/organization-permissions.mjs';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  const { id } = await params;
  const membership = await getApprovedOrganizationMembership(user.id, id);
  if (!membership && user.role !== 'MASTER') return NextResponse.json({ error: 'Acesso não autorizado a esta empresa.' }, { status: 403 });
  const members = await prisma.organizationMembership.findMany({ where: { organizationId: id }, select: { id: true, role: true, status: true, createdAt: true, user: { select: { id: true, name: true, email: true, role: true } } }, orderBy: { createdAt: 'asc' } });
  return NextResponse.json(members);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  const { id } = await params;
  if (!(await canManageOrganization(user.id, id)) && user.role !== 'MASTER') return NextResponse.json({ error: 'Somente o responsável ou administrador aprovado pode convidar membros.' }, { status: 403 });
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const role = typeof body.role === 'string' ? body.role : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Informe um e-mail válido.' }, { status: 400 });
    const organization = await prisma.organization.findUnique({ where: { id }, select: { type: true, active: true, verificationStatus: true } });
    const inviter = await getApprovedOrganizationMembership(user.id, id);
    if (!organization || !organization.active || organization.verificationStatus !== 'APPROVED'
      || !inviter || !canInviteOrganizationRole(organization.type || 'COMPANY', inviter.role, role)) {
      return NextResponse.json({ error: 'A função solicitada não pode ser convidada para esta organização.' }, { status: 403 });
    }
    const invitedUser = await prisma.user.findUnique({ where: { email }, select: { id: true, emailVerifiedAt: true, phoneVerifiedAt: true, identityStatus: true, professionalProfile: { select: { status: true } } } });
    if (!invitedUser) return NextResponse.json({ error: 'A pessoa precisa criar sua conta pessoal antes de receber um convite.' }, { status: 404 });
    if (invitedUser.identityStatus === 'PENDING' && (!invitedUser.emailVerifiedAt || !invitedUser.phoneVerifiedAt)) return NextResponse.json({ error: 'A pessoa precisa confirmar e-mail e celular antes de ser convidada.' }, { status: 409 });
    if (role === 'BROKER' && invitedUser.professionalProfile?.status !== 'VERIFIED') return NextResponse.json({ error: 'O perfil de corretor só pode ser vinculado após a validação do CRECI.' }, { status: 409 });
    const member = await prisma.organizationMembership.create({ data: { organizationId: id, userId: invitedUser.id, role, status: 'PENDING', invitedById: user.id }, select: { id: true, role: true, status: true } });
    return NextResponse.json({ membership: member, message: 'Convite criado. A pessoa precisa aceitá-lo na área Identidade e acessos.' }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return NextResponse.json({ error: 'Esta pessoa já tem um vínculo com a empresa.' }, { status: 409 });
    return NextResponse.json({ error: 'Não foi possível criar o convite agora.' }, { status: 500 });
  }
}
