import { prisma } from '@/lib/prisma';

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
