import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';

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
      prisma.project.count({ where: { status: { not: 'ARCHIVED' } } }),
      prisma.unit.count({ where: { project: { status: { not: 'ARCHIVED' } } } }),
      prisma.unit.count({ where: { status: 'AVAILABLE', project: { status: { not: 'ARCHIVED' } } } }),
      prisma.unit.count({ where: { status: 'SOLD', project: { status: { not: 'ARCHIVED' } } } }),
      prisma.client.count({ where: { assignedTo: user.id } }),
      prisma.deal.count({ where: { assignedTo: user.id } }),
      prisma.deal.aggregate({
        _sum: { value: true },
        where: { stage: { not: 'CLOSED_LOST' }, assignedTo: user.id },
      }),
      prisma.unit.groupBy({
        by: ['status'],
        _count: true,
      }),
      prisma.project.findMany({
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
