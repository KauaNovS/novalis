import { NextResponse } from 'next/server';
import { getPartnerFromRequest, getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { projectTenantWhere, unitTenantWhere } from '@/lib/tenant-scope.mjs';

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
  const project = await prisma.project.findFirst({
    where: projectTenantWhere(user, { id: projectId, status: { not: 'ARCHIVED' } }),
    select: { id: true, organizationId: true },
  });
  return Boolean(project);
}

export async function canReadProject(request: Request, projectId: string): Promise<boolean> {
  const user = await getUserFromRequest(request);
  if (!user) return false;
  const project = await prisma.project.findFirst({
    where: projectTenantWhere(user, { id: projectId, status: { not: 'ARCHIVED' } }),
    select: { id: true },
  });
  return Boolean(project);
}

export async function canReadUnit(request: Request, unitId: string): Promise<boolean> {
  const user = await getUserFromRequest(request);
  if (!user) return false;
  const unit = await prisma.unit.findFirst({
    where: unitTenantWhere(user, { id: unitId, status: { not: 'ARCHIVED' } }),
    select: { id: true },
  });
  return Boolean(unit);
}

export async function canWriteUnit(request: Request, unitId: string): Promise<boolean> {
  const unit = await prisma.unit.findFirst({ where: { id: unitId, status: { not: 'ARCHIVED' } }, select: { projectId: true } });
  return Boolean(unit && await canWriteProject(request, unit.projectId));
}
