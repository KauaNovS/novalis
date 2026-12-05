import type { Prisma } from '@prisma/client';

type TenantUser = { id: string; role: string; organizationId: string | null } | null | undefined;

export function projectTenantWhere(user: TenantUser, conditions?: Prisma.ProjectWhereInput): Prisma.ProjectWhereInput;
export function unitTenantWhere(user: TenantUser, conditions?: Prisma.UnitWhereInput): Prisma.UnitWhereInput;
export function teamMembershipWhere(user: TenantUser): Prisma.TeamWhereInput;
export function canManageTeam(user: TenantUser, team: { leaderId: string } | null | undefined): boolean;
export function canManageTeamMember(user: TenantUser, team: { leaderId: string } | null | undefined, leaderOrganizationId: string | null | undefined, memberOrganizationId: string | null | undefined): boolean;
export function sameOrganization(firstOrganizationId: string | null | undefined, secondOrganizationId: string | null | undefined): boolean;
