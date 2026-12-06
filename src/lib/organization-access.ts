import { prisma } from '@/lib/prisma';
import { hasOrganizationPermission } from '@/lib/organization-permissions.mjs';

const MANAGEMENT_ROLES = new Set(['OWNER', 'ADMIN']);

export async function getApprovedOrganizationMembership(userId: string, organizationId: string) {
  return prisma.organizationMembership.findFirst({
    where: {
      userId,
      organizationId,
      status: 'APPROVED',
      organization: { verificationStatus: 'APPROVED', active: true },
    },
    select: { id: true, role: true, status: true },
  });
}

export async function canManageOrganization(userId: string, organizationId: string): Promise<boolean> {
  const membership = await getApprovedOrganizationMembership(userId, organizationId);
  return Boolean(membership && MANAGEMENT_ROLES.has(membership.role));
}

export async function hasApprovedOrganizationRole(userId: string, organizationId: string, roles: string[]): Promise<boolean> {
  const membership = await prisma.organizationMembership.findFirst({
    where: { userId, organizationId, status: 'APPROVED', role: { in: roles }, organization: { verificationStatus: 'APPROVED', active: true } },
    select: { id: true },
  });
  return Boolean(membership);
}

export async function userHasProjectPermission(userId: string, projectId: string, permission: string): Promise<boolean> {
  const project = await prisma.project.findFirst({
    where: { id: projectId, status: { not: 'ARCHIVED' } },
    select: { organizationId: true },
  });
  if (!project) return false;

  const ownerMembership = await prisma.organizationMembership.findFirst({
    where: { userId, organizationId: project.organizationId, status: 'APPROVED', organization: { active: true, verificationStatus: 'APPROVED' } },
    select: { role: true },
  });
  if (ownerMembership && hasOrganizationPermission(ownerMembership.role, permission)) return true;

  const grants = await prisma.projectAccessGrant.findMany({
    where: {
      projectId,
      status: 'ACTIVE',
      revokedAt: null,
      OR: [
        { userId },
        { organization: { memberships: { some: { userId, status: 'APPROVED', organization: { active: true, verificationStatus: 'APPROVED' } } } } },
      ],
      AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }],
    },
    select: { permissions: true },
  });
  return grants.some((grant) => {
    try { return (JSON.parse(grant.permissions) as unknown[]).includes(permission); } catch { return false; }
  });
}

export async function getProjectIdsWithPermission(userId: string, permission: string): Promise<string[]> {
  const memberships = await prisma.organizationMembership.findMany({
    where: { userId, status: 'APPROVED', organization: { active: true, verificationStatus: 'APPROVED' } },
    select: { organizationId: true, role: true },
  });
  const ownerOrganizationIds = memberships.filter((membership) => hasOrganizationPermission(membership.role, permission)).map((membership) => membership.organizationId);
  const ownerProjects = ownerOrganizationIds.length ? await prisma.project.findMany({ where: { organizationId: { in: ownerOrganizationIds }, status: { not: 'ARCHIVED' } }, select: { id: true } }) : [];
  const grants = await prisma.projectAccessGrant.findMany({
    where: {
      status: 'ACTIVE', revokedAt: null,
      OR: [{ userId }, ...(memberships.length ? [{ organizationId: { in: memberships.map((membership) => membership.organizationId) } }] : [])],
      AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }],
    },
    select: { projectId: true, permissions: true },
  });
  const grantedProjectIds = grants.filter((grant) => {
    try { return (JSON.parse(grant.permissions) as unknown[]).includes(permission); } catch { return false; }
  }).map((grant) => grant.projectId);
  return [...new Set([...ownerProjects.map((project) => project.id), ...grantedProjectIds])];
}
