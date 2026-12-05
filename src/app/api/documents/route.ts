import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { projectTenantWhere } from '@/lib/tenant-scope.mjs';

async function GETHandler(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

    const tenantFilter = projectTenantWhere(user);
    const documents = await prisma.document.findMany({
      where: {
        status: { not: 'ARCHIVED' },
        ...(projectId ? { projectId } : {}),
        ...(user.role === 'MASTER' ? {} : { project: { is: tenantFilter } }),
      },
      orderBy: { uploadedAt: 'desc' },
      include: {
        project: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json(documents);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao carregar documentos' }, { status: 500 });
  }
}

export const GET = withUserAuth(GETHandler);
