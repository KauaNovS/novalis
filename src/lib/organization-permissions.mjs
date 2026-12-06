export const ORGANIZATION_ROLES = Object.freeze({
  OWNER: ['organization.manage', 'members.manage', 'partnerships.review', 'projects.manage', 'inventory.read', 'inventory.write', 'pricing.read', 'pricing.write', 'documents.read', 'documents.upload', 'documents.publish', 'crm.manage', 'finance.manage', 'legal.manage', 'teams.manage'],
  ADMIN: ['organization.manage', 'members.manage', 'partnerships.review', 'projects.manage', 'inventory.read', 'inventory.write', 'pricing.read', 'pricing.write', 'documents.read', 'documents.upload', 'documents.publish', 'crm.manage', 'finance.manage', 'legal.manage', 'teams.manage'],
  PARTNERSHIP_MANAGER: ['partnerships.review', 'projects.manage', 'inventory.read', 'pricing.read', 'documents.read', 'documents.publish'],
  PROJECT_MANAGER: ['projects.manage', 'inventory.read', 'pricing.read', 'documents.read', 'documents.upload', 'documents.publish'],
  INVENTORY_EDITOR: ['inventory.read', 'inventory.write', 'documents.read', 'documents.upload'],
  PRICING_EDITOR: ['inventory.read', 'pricing.read', 'pricing.write', 'documents.read', 'documents.upload'],
  DOCUMENT_MANAGER: ['documents.read', 'documents.upload', 'documents.publish'],
  LEGAL: ['documents.read', 'documents.upload', 'legal.manage'],
  FINANCE: ['finance.manage', 'pricing.read'],
  SALES_MANAGER: ['catalog.read', 'inventory.read', 'pricing.read', 'crm.manage', 'teams.manage', 'documents.read'],
  BROKER: ['catalog.read', 'inventory.read', 'pricing.read', 'crm.own', 'documents.read'],
  BDR: ['catalog.read', 'inventory.read', 'crm.assigned', 'documents.read'],
});

const ROLES_BY_ORGANIZATION_TYPE = Object.freeze({
  DEVELOPER: new Set(['OWNER', 'ADMIN', 'PARTNERSHIP_MANAGER', 'PROJECT_MANAGER', 'INVENTORY_EDITOR', 'PRICING_EDITOR', 'DOCUMENT_MANAGER', 'LEGAL', 'FINANCE']),
  BUILDER: new Set(['OWNER', 'ADMIN', 'PROJECT_MANAGER', 'DOCUMENT_MANAGER', 'LEGAL', 'FINANCE']),
  AGENCY: new Set(['OWNER', 'ADMIN', 'SALES_MANAGER', 'BROKER', 'BDR', 'FINANCE', 'LEGAL']),
});

export function roleCanAccessOrganizationType(role, organizationType) {
  return Boolean(ROLES_BY_ORGANIZATION_TYPE[organizationType]?.has(role));
}

export function hasOrganizationPermission(role, permission) {
  return Boolean(ORGANIZATION_ROLES[role]?.includes(permission));
}

export function canInviteOrganizationRole(organizationType, inviterRole, inviteeRole) {
  return ['OWNER', 'ADMIN'].includes(inviterRole)
    && roleCanAccessOrganizationType(inviteeRole, organizationType)
    && inviteeRole !== 'OWNER';
}

export const PARTNERSHIP_REQUEST_PERMISSIONS = Object.freeze([
  'catalog.read',
  'inventory.read',
  'pricing.read',
  'documents.read',
]);

export function normalizePartnershipPermissions(values) {
  if (!Array.isArray(values)) return null;
  const permissions = [...new Set(values)];
  if (!permissions.length || permissions.some((value) => !PARTNERSHIP_REQUEST_PERMISSIONS.includes(value))) return null;
  return permissions;
}

export function hasProjectPermission(grant, permission, now = new Date()) {
  if (!grant || grant.status !== 'ACTIVE' || grant.revokedAt) return false;
  if (grant.expiresAt && new Date(grant.expiresAt).getTime() <= now.getTime()) return false;
  let permissions;
  try {
    permissions = JSON.parse(grant.permissions || '[]');
  } catch {
    return false;
  }
  return Array.isArray(permissions) && permissions.includes(permission);
}
