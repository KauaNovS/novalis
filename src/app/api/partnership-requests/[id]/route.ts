import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { hasApprovedOrganizationRole } from '@/lib/organization-access';

const REVIEW_ROLES = ['OWNER', 'ADMIN', 'PARTNERSHIP_MANAGER'];

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  const { id } = await params;
  const request = await prisma.partnershipRequest.findUnique({ where: { id }, select: { id: true, status: true, projectId: true, targetOrganizationId: true, applicantOrganizationId: true, applicantUserId: true, requestedPermissions: true, grant: { select: { id: true, status: true } } } });
  if (!request) return NextResponse.json({ error: 'Solicitação não encontrada.' }, { status: 404 });
  if (user.role !== 'MASTER' && !(await hasApprovedOrganizationRole(user.id, request.targetOrganizationId, REVIEW_ROLES))) return NextResponse.json({ error: 'Somente a equipe de parceria da incorporadora pode decidir esta solicitação.' }, { status: 403 });

  let body: { action?: string; note?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Corpo inválido.' }, { status: 400 }); }
  const note = typeof body.note === 'string' ? body.note.trim().slice(0, 2000) : null;

  if (body.action === 'REJECT' || body.action === 'APPROVE') {
    if (request.status !== 'PENDING') return NextResponse.json({ error: 'A solicitação já foi analisada.' }, { status: 409 });
    if (body.action === 'REJECT') {
      await prisma.partnershipRequest.update({ where: { id }, data: { status: 'REJECTED', reviewedById: user.id, reviewedAt: new Date(), reviewNote: note } });
      return NextResponse.json({ success: true, status: 'REJECTED' });
    }
    const permissions = JSON.parse(request.requestedPermissions) as string[];
    if (request.applicantOrganizationId) {
      const agency = await prisma.organization.findFirst({ where: { id: request.applicantOrganizationId, type: 'AGENCY', active: true, verificationStatus: 'APPROVED', memberships: { some: { userId: request.applicantUserId, status: 'APPROVED', role: { in: ['OWNER', 'ADMIN', 'SALES_MANAGER', 'BROKER'] } } } }, select: { id: true } });
      if (!agency) return NextResponse.json({ error: 'A imobiliária ou o responsável pela solicitação não está mais habilitado.' }, { status: 409 });
    } else {
      const profile = await prisma.professionalProfile.findFirst({ where: { userId: request.applicantUserId, status: 'VERIFIED' }, select: { id: true } });
      if (!profile) return NextResponse.json({ error: 'O CRECI do solicitante não está mais validado.' }, { status: 409 });
    }
    await prisma.$transaction(async (tx) => {
      await tx.partnershipRequest.update({ where: { id }, data: { status: 'APPROVED', reviewedById: user.id, reviewedAt: new Date(), reviewNote: note } });
      await tx.projectAccessGrant.create({ data: { projectId: request.projectId, organizationId: request.applicantOrganizationId, userId: request.applicantOrganizationId ? null : request.applicantUserId, permissions: JSON.stringify(permissions), grantedById: user.id, requestId: request.id } });
    });
    return NextResponse.json({ success: true, status: 'APPROVED', permissions });
  }

  if (body.action === 'REVOKE') {
    if (!request.grant || request.grant.status !== 'ACTIVE') return NextResponse.json({ error: 'Não há acesso ativo para revogar.' }, { status: 409 });
    await prisma.$transaction([
      prisma.projectAccessGrant.update({ where: { id: request.grant.id }, data: { status: 'REVOKED', revokedAt: new Date() } }),
      prisma.partnershipRequest.update({ where: { id }, data: { status: 'REVOKED', reviewedById: user.id, reviewedAt: new Date(), reviewNote: note } }),
    ]);
    return NextResponse.json({ success: true, status: 'REVOKED' });
  }

  return NextResponse.json({ error: 'Ação inválida. Use APPROVE, REJECT ou REVOKE.' }, { status: 400 });
}
