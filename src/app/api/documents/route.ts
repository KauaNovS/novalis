import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { getProjectIdsWithPermission } from '@/lib/organization-access';

async function GETHandler(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

    const accessibleProjects = user.role === 'MASTER'
      ? (await prisma.project.findMany({ where: projectId ? { id: projectId } : { status: { not: 'ARCHIVED' } }, select: { id: true } })).map((project) => project.id)
      : await getProjectIdsWithPermission(user.id, 'documents.read');
    const documents = await prisma.document.findMany({
      where: {
        status: { not: 'ARCHIVED' },
        projectId: { in: projectId ? accessibleProjects.filter((id) => id === projectId) : accessibleProjects },
      },
      orderBy: { uploadedAt: 'desc' },
      select: { id: true, name: true, type: true, mimeType: true, size: true, status: true, category: true, reviewStatus: true, version: true, publishedAt: true, uploadedBy: true, uploadedAt: true, projectId: true, project: { select: { name: true } } },
    });

    return NextResponse.json(documents);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao carregar documentos' }, { status: 500 });
  }
}

export const GET = withUserAuth(GETHandler);
