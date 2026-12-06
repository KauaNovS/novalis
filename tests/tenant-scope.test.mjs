import test from 'node:test';
import assert from 'node:assert/strict';
import { canManageTeam, canManageTeamMember, projectTenantWhere, sameOrganization, teamMembershipWhere, unitTenantWhere } from '../src/lib/tenant-scope.mjs';

const orgA = { id: 'user-a', role: 'BROKER', organizationId: 'org-a' };
const master = { id: 'global-admin', role: 'MASTER', organizationId: null };

test('projeto limita consulta à organização e mantém condições sem sobrescrever o tenant', () => {
  assert.deepEqual(projectTenantWhere(orgA, { status: 'ACTIVE', organizationId: 'org-b' }), {
    AND: [{ organizationId: 'org-a' }, { status: 'ACTIVE', organizationId: 'org-b' }],
  });
});

test('usuário sem organização não recebe predicado global de projetos ou unidades', () => {
  assert.deepEqual(projectTenantWhere({ ...orgA, organizationId: null }), { id: { in: [] } });
  assert.deepEqual(unitTenantWhere({ ...orgA, organizationId: null }), {
    AND: [{}, { project: { id: { in: [] } } }],
  });
});

test('administrador global é explicitamente distinguido do acesso por organização', () => {
  assert.deepEqual(projectTenantWhere(master), {});
  assert.deepEqual(unitTenantWhere(master, { status: 'AVAILABLE' }), {
    AND: [{ status: 'AVAILABLE' }, { project: {} }],
  });
});

test('equipes são limitadas às equipes lideradas ou das quais o usuário é membro', () => {
  assert.deepEqual(teamMembershipWhere(orgA), {
    OR: [{ leaderId: 'user-a' }, { members: { some: { id: 'user-a' } } }],
  });
  assert.deepEqual(teamMembershipWhere(master), {});
});

test('gestão de equipe e vínculo exigem líder autorizado e organização correspondente', () => {
  const team = { leaderId: 'user-a' };
  assert.equal(canManageTeam(orgA, team), true);
  assert.equal(canManageTeam({ ...orgA, id: 'user-b' }, team), false);
  assert.equal(canManageTeamMember(orgA, team, 'org-a', 'org-a'), true);
  assert.equal(canManageTeamMember(orgA, team, 'org-a', 'org-b'), false);
  assert.equal(canManageTeamMember({ ...orgA, organizationId: null }, team, 'org-a', 'org-a'), false);
  assert.equal(canManageTeamMember(master, team, 'org-a', 'org-b'), true);
  assert.equal(sameOrganization('org-a', 'org-a'), true);
  assert.equal(sameOrganization('org-a', 'org-b'), false);
  assert.equal(sameOrganization(null, 'org-a'), false);
});
