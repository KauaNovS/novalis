import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { projectTenantWhere, unitTenantWhere } from '@/lib/tenant-scope.mjs';

async function GETHandler(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    const [
      totalProjects,
      totalUnits,
      availableUnits,
      soldUnits,
      totalClients,
      totalDeals,
      totalPipelineValue,
      unitsByStatus,
      recentProjects,
      recentClients,
      recentDeals,
    ] = await Promise.all([
      prisma.project.count({ where: projectTenantWhere(user, { status: { not: 'ARCHIVED' } }) }),
      prisma.unit.count({ where: unitTenantWhere(user, { project: { is: { status: { not: 'ARCHIVED' } } } }) }),
      prisma.unit.count({ where: unitTenantWhere(user, { status: 'AVAILABLE', project: { is: { status: { not: 'ARCHIVED' } } } }) }),
      prisma.unit.count({ where: unitTenantWhere(user, { status: 'SOLD', project: { is: { status: { not: 'ARCHIVED' } } } }) }),
      prisma.client.count({ where: { assignedTo: user.id } }),
      prisma.deal.count({ where: { assignedTo: user.id } }),
      prisma.deal.aggregate({
        _sum: { value: true },
        where: { stage: { not: 'CLOSED_LOST' }, assignedTo: user.id },
      }),
      prisma.unit.groupBy({
        by: ['status'],
        _count: true,
        where: unitTenantWhere(user),
      }),
      prisma.project.findMany({
        where: projectTenantWhere(user),
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.client.findMany({
        where: { assignedTo: user.id },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.deal.findMany({
        where: { assignedTo: user.id },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { client: { select: { name: true } } },
      }),
    ]);

    return NextResponse.json({
      totalProjects,
      totalUnits,
      availableUnits,
      soldUnits,
      totalClients,
      totalDeals,
      totalPipelineValue: totalPipelineValue._sum.value || 0,
      unitsByStatus,
      recentProjects,
      recentClients,
      recentDeals,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao carregar dashboard' },
      { status: 500 }
    );
  }
}

export const GET = withUserAuth(GETHandler);
