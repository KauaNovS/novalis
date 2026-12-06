import { NextResponse } from 'next/server';
import { getPartnerFromRequest, getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { userHasProjectPermission } from '@/lib/organization-access';

type ApiHandler = (...args: any[]) => Promise<Response> | Response;

export function withUserAuth(handler: ApiHandler): ApiHandler {
  return async (...args: any[]) => {
    const user = await getUserFromRequest(args[0] as Request);
    if (!user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    return handler(...args);
  };
}

export function withRoles(roles: string[], handler: ApiHandler): ApiHandler {
  return async (...args: any[]) => {
    const user = await getUserFromRequest(args[0] as Request);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    if (!roles.includes(user.role)) {
      return NextResponse.json({ error: 'Sem permissão para esta operação' }, { status: 403 });
    }
    return handler(...args);
  };
}

export function withPartnerAuth(handler: ApiHandler): ApiHandler {
  return async (...args: any[]) => {
    const partner = await getPartnerFromRequest(args[0] as Request);
    if (!partner) return NextResponse.json({ error: 'Empresa não autenticada' }, { status: 401 });
    return handler(...args);
  };
}

export async function canWriteProject(request: Request, projectId: string): Promise<boolean> {
  const user = await getUserFromRequest(request);
  if (!user) return false;
  if (user.role === 'MASTER') return true;
  return userHasProjectPermission(user.id, projectId, 'projects.manage');
}

export async function canReadProject(request: Request, projectId: string): Promise<boolean> {
  const user = await getUserFromRequest(request);
  if (!user) return false;
  if (user.role === 'MASTER') return prisma.project.count({ where: { id: projectId, status: { not: 'ARCHIVED' } } }).then(Boolean);
  const permissions = ['projects.manage', 'catalog.read', 'inventory.read', 'pricing.read', 'documents.read'];
  for (const permission of permissions) {
    if (await userHasProjectPermission(user.id, projectId, permission)) return true;
  }
  return false;
}

export async function canReadUnit(request: Request, unitId: string): Promise<boolean> {
  const user = await getUserFromRequest(request);
  if (!user) return false;
  const unit = await prisma.unit.findFirst({ where: { id: unitId, status: { not: 'ARCHIVED' } }, select: { projectId: true } });
  if (!unit) return false;
  if (user.role === 'MASTER') return true;
  return (await userHasProjectPermission(user.id, unit.projectId, 'inventory.read'))
    || (await userHasProjectPermission(user.id, unit.projectId, 'pricing.read'));
}

export async function canReadPricesForUnit(request: Request, unitId: string): Promise<boolean> {
  const user = await getUserFromRequest(request);
  if (!user) return false;
  if (user.role === 'MASTER') return true;
  const unit = await prisma.unit.findUnique({ where: { id: unitId }, select: { projectId: true } });
  return Boolean(unit && await userHasProjectPermission(user.id, unit.projectId, 'pricing.read'));
}

export async function canWriteUnit(request: Request, unitId: string): Promise<boolean> {
  const user = await getUserFromRequest(request);
  if (!user) return false;
  const unit = await prisma.unit.findFirst({ where: { id: unitId, status: { not: 'ARCHIVED' } }, select: { projectId: true } });
  if (!unit) return false;
  if (user.role === 'MASTER') return true;
  return (await userHasProjectPermission(user.id, unit.projectId, 'inventory.write'))
    || (await userHasProjectPermission(user.id, unit.projectId, 'pricing.write'));
}
