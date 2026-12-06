import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ORGANIZATION_ROLES, roleCanAccessOrganizationType } from '@/lib/organization-permissions.mjs';

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  const [memberships, professional] = await Promise.all([
    prisma.organizationMembership.findMany({ where: { userId: user.id, status: 'APPROVED', organization: { active: true } }, select: { role: true, status: true, organization: { select: { id: true, name: true, type: true, verificationStatus: true } } }, orderBy: { createdAt: 'asc' } }),
    prisma.professionalProfile.findUnique({ where: { userId: user.id }, select: { status: true } }),
  ]);
  const organizationRoles = ORGANIZATION_ROLES as Record<string, string[]>;
  const organizations = memberships.map((membership) => ({ ...membership.organization, role: membership.role, permissions: organizationRoles[membership.role] || [], roleAllowedForOrganizationType: roleCanAccessOrganizationType(membership.role, membership.organization.type || 'COMPANY') }));
  const permissions = new Set(organizations.filter((organization) => organization.verificationStatus === 'APPROVED').flatMap((organization) => organization.permissions));
  const organizationIds = organizations.filter((organization) => organization.verificationStatus === 'APPROVED').map((organization) => organization.id);
  const grants = await prisma.projectAccessGrant.findMany({ where: { status: 'ACTIVE', revokedAt: null, OR: [{ userId: user.id }, ...(organizationIds.length ? [{ organizationId: { in: organizationIds } }] : [])], AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }] }, select: { permissions: true } });
  for (const grant of grants) {
    try { for (const permission of JSON.parse(grant.permissions) as string[]) permissions.add(permission); } catch { /* invalid grants never expand the workspace */ }
  }
  return NextResponse.json({
    user: { id: user.id, role: user.role, professionalStatus: professional?.status || null },
    organizations,
    features: {
      partnerships: user.role === 'MASTER' || professional?.status === 'VERIFIED' || permissions.has('partnerships.review') || permissions.has('catalog.read'),
      finance: user.role === 'MASTER' || permissions.has('finance.manage'),
      legal: user.role === 'MASTER' || permissions.has('legal.manage'),
      teams: user.role === 'MASTER' || permissions.has('teams.manage'),
      inventory: user.role === 'MASTER' || permissions.has('inventory.read'),
      documents: user.role === 'MASTER' || permissions.has('documents.read'),
      pricing: user.role === 'MASTER' || permissions.has('pricing.read'),
    },
  });
}
