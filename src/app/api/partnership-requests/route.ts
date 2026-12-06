import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { normalizePartnershipPermissions } from '@/lib/organization-permissions.mjs';

const APPLICANT_ROLES = ['OWNER', 'ADMIN', 'SALES_MANAGER', 'BROKER'];
const REVIEW_ROLES = ['OWNER', 'ADMIN', 'PARTNERSHIP_MANAGER'];

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  const reviewMemberships = await prisma.organizationMembership.findMany({
    where: { userId: user.id, status: 'APPROVED', role: { in: REVIEW_ROLES }, organization: { type: 'DEVELOPER', active: true, verificationStatus: 'APPROVED' } },
    select: { organizationId: true },
  });
  const applicantMemberships = await prisma.organizationMembership.findMany({
    where: { userId: user.id, status: 'APPROVED', role: { in: APPLICANT_ROLES }, organization: { type: 'AGENCY', active: true, verificationStatus: 'APPROVED' } },
    select: { organizationId: true },
  });
  const conditions: object[] = [{ applicantUserId: user.id }];
  if (reviewMemberships.length) conditions.push({ targetOrganizationId: { in: reviewMemberships.map((membership) => membership.organizationId) } });
  if (applicantMemberships.length) conditions.push({ applicantOrganizationId: { in: applicantMemberships.map((membership) => membership.organizationId) } });
  const requests = await prisma.partnershipRequest.findMany({
    where: user.role === 'MASTER' ? {} : { OR: conditions },
    include: { project: { select: { id: true, name: true, imageUrl: true } }, targetOrganization: { select: { id: true, name: true } }, applicantOrganization: { select: { id: true, name: true, type: true } }, applicantUser: { select: { id: true, name: true, email: true } }, grant: { select: { id: true, status: true, expiresAt: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  const reviewerOrganizationIds = new Set(reviewMemberships.map((membership) => membership.organizationId));
  return NextResponse.json(requests.map((request) => ({ ...request, viewerCanReview: user.role === 'MASTER' || reviewerOrganizationIds.has(request.targetOrganizationId) })));
}

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  try {
    const body = await req.json();
    const projectId = typeof body.projectId === 'string' ? body.projectId : '';
    const applicantOrganizationId = typeof body.organizationId === 'string' ? body.organizationId : null;
    const permissions = normalizePartnershipPermissions(body.permissions ?? ['catalog.read', 'inventory.read', 'pricing.read', 'documents.read']);
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : null;
    if (!projectId || !permissions) return NextResponse.json({ error: 'Projeto e permissões válidas são obrigatórios.' }, { status: 400 });

    const project = await prisma.project.findFirst({ where: { id: projectId, status: { not: 'ARCHIVED' }, organization: { type: 'DEVELOPER', active: true, verificationStatus: 'APPROVED' } }, select: { id: true, organizationId: true } });
    if (!project) return NextResponse.json({ error: 'Empreendimento não encontrado ou sem parceria disponível.' }, { status: 404 });

    if (applicantOrganizationId) {
      const agency = await prisma.organization.findFirst({ where: { id: applicantOrganizationId, type: 'AGENCY', active: true, verificationStatus: 'APPROVED', memberships: { some: { userId: user.id, status: 'APPROVED', role: { in: APPLICANT_ROLES } } } }, select: { id: true } });
      if (!agency) return NextResponse.json({ error: 'A solicitação empresarial deve partir de uma imobiliária ativa e de um membro autorizado. BDRs não podem solicitar parcerias.' }, { status: 403 });
    } else {
      const profile = await prisma.professionalProfile.findFirst({ where: { userId: user.id, status: 'VERIFIED' }, select: { id: true } });
      if (!profile) return NextResponse.json({ error: 'Somente um corretor com CRECI verificado pode solicitar parceria individual.' }, { status: 403 });
    }

    const existing = await prisma.partnershipRequest.findFirst({ where: { projectId, applicantUserId: user.id, applicantOrganizationId, status: 'PENDING' }, select: { id: true } });
    if (existing) return NextResponse.json({ error: 'Já existe uma solicitação pendente para este empreendimento.' }, { status: 409 });

    const partnershipRequest = await prisma.partnershipRequest.create({ data: { projectId, applicantUserId: user.id, applicantOrganizationId, targetOrganizationId: project.organizationId, requestedPermissions: JSON.stringify(permissions), message }, select: { id: true, projectId: true, applicantOrganizationId: true, targetOrganizationId: true, requestedPermissions: true, status: true, createdAt: true } });
    return NextResponse.json({ request: partnershipRequest }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Não foi possível enviar a solicitação de parceria.' }, { status: 500 });
  }
}
