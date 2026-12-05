/**
 * Prisma where builders for tenant-owned resources.
 * The public project catalog is handled separately; inventory and private
 * records must always pass through these scoped predicates.
 */
export function projectTenantWhere(user, conditions = {}) {
  const tenant = user?.role === 'MASTER'
    ? {}
    : user?.organizationId
      ? { organizationId: user.organizationId }
      : { id: { in: [] } };

  return Object.keys(conditions).length ? { AND: [tenant, conditions] } : tenant;
}

export function unitTenantWhere(user, conditions = {}) {
  const project = user?.role === 'MASTER'
    ? {}
    : user?.organizationId
      ? { organizationId: user.organizationId }
      : { id: { in: [] } };

  return {
    AND: [conditions, { project }],
  };
}

export function teamMembershipWhere(user) {
  if (user?.role === 'MASTER') return {};
  if (!user?.id) return { id: { in: [] } };
  return {
    OR: [
      { leaderId: user.id },
      { members: { some: { id: user.id } } },
    ],
  };
}

export function canManageTeam(user, team) {
  return Boolean(user && team && (user.role === 'MASTER' || team.leaderId === user.id));
}

export function canManageTeamMember(user, team, leaderOrganizationId, memberOrganizationId) {
  if (!canManageTeam(user, team)) return false;
  if (user.role === 'MASTER') return true;
  return sameOrganization(user.organizationId, leaderOrganizationId)
    && sameOrganization(leaderOrganizationId, memberOrganizationId);
}

export function sameOrganization(firstOrganizationId, secondOrganizationId) {
  return Boolean(firstOrganizationId && secondOrganizationId && firstOrganizationId === secondOrganizationId);
}
