import test from 'node:test';
import assert from 'node:assert/strict';
import { canInviteOrganizationRole, hasOrganizationPermission, hasProjectPermission, normalizePartnershipPermissions, roleCanAccessOrganizationType } from '../src/lib/organization-permissions.mjs';

test('papéis são limitados ao tipo de organização compatível', () => {
  assert.equal(roleCanAccessOrganizationType('PARTNERSHIP_MANAGER', 'DEVELOPER'), true);
  assert.equal(roleCanAccessOrganizationType('PARTNERSHIP_MANAGER', 'AGENCY'), false);
  assert.equal(roleCanAccessOrganizationType('BDR', 'AGENCY'), true);
  assert.equal(roleCanAccessOrganizationType('BDR', 'DEVELOPER'), false);
});

test('convites de BDR só podem ser feitos por administrador de imobiliária', () => {
  assert.equal(canInviteOrganizationRole('AGENCY', 'ADMIN', 'BDR'), true);
  assert.equal(canInviteOrganizationRole('DEVELOPER', 'ADMIN', 'BDR'), false);
  assert.equal(canInviteOrganizationRole('AGENCY', 'BROKER', 'BDR'), false);
});

test('permissões de papel mantêm edição de preço restrita', () => {
  assert.equal(hasOrganizationPermission('PRICING_EDITOR', 'pricing.write'), true);
  assert.equal(hasOrganizationPermission('BROKER', 'pricing.write'), false);
});

test('solicitações rejeitam permissões fora da lista e normalizam duplicatas', () => {
  assert.deepEqual(normalizePartnershipPermissions(['catalog.read', 'inventory.read', 'catalog.read']), ['catalog.read', 'inventory.read']);
  assert.equal(normalizePartnershipPermissions(['finance.manage']), null);
});

test('concessão expirada, revogada ou com permissão ausente não libera projeto', () => {
  const grant = { status: 'ACTIVE', permissions: '["documents.read"]', expiresAt: null, revokedAt: null };
  assert.equal(hasProjectPermission(grant, 'documents.read'), true);
  assert.equal(hasProjectPermission({ ...grant, revokedAt: new Date() }, 'documents.read'), false);
  assert.equal(hasProjectPermission({ ...grant, expiresAt: new Date(Date.now() - 1000) }, 'documents.read'), false);
  assert.equal(hasProjectPermission(grant, 'pricing.write'), false);
});
