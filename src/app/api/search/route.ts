import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { projectTenantWhere, unitTenantWhere } from '@/lib/tenant-scope.mjs';

async function GETHandler(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim() || '';

  if (!q) {
    return NextResponse.json({ projects: [], units: [], clients: [], documents: [] });
  }

  try {
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    const [projects, units, clients, documents] = await Promise.all([
      prisma.project.findMany({
        where: user.role === 'MASTER'
          ? {
          status: { not: 'ARCHIVED' },
          OR: [
            { name: { contains: q } },
            { city: { contains: q } },
            { neighborhood: { contains: q } },
          ],
        }
          : {
          status: 'ACTIVE',
          OR: [
            { name: { contains: q } },
            { city: { contains: q } },
            { neighborhood: { contains: q } },
          ],
        },
        select: {
          id: true, name: true, slug: true, description: true, projectStage: true,
          neighborhood: true, city: true, state: true, deliveryDate: true,
          imageUrl: true, totalUnits: true, totalTowers: true, status: true,
          developer: { select: { id: true, name: true } },
          builder: { select: { id: true, name: true } },
        },
        take: 5,
      }),
      prisma.unit.findMany({
        where: unitTenantWhere(user, {
          status: { not: 'ARCHIVED' },
          project: { is: { status: { not: 'ARCHIVED' } } },
          OR: [
            { unitNumber: { contains: q } },
            { typology: { contains: q } },
          ],
        }),
        include: { project: { select: { name: true } } },
        take: 5,
      }),
      prisma.client.findMany({
        where: {
          assignedTo: user.id,
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
          ],
        },
        take: 5,
      }),
      prisma.document.findMany({
        where: {
          name: { contains: q }, status: { not: 'ARCHIVED' },
          ...(user.role === 'MASTER' ? {} : { project: { is: projectTenantWhere(user) } }),
        },
        take: 5,
      }),
    ]);

    return NextResponse.json({ projects, units, clients, documents });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export const GET = withUserAuth(GETHandler);
