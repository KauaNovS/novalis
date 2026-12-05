import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canWriteProject } from '@/lib/api-auth';
import { getUserFromRequest } from '@/lib/auth';
import { projectTenantWhere } from '@/lib/tenant-scope.mjs';

async function GETHandler(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return NextResponse.json({ error: 'projectId é obrigatório' }, { status: 400 });
    }
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    const project = await prisma.project.findFirst({ where: projectTenantWhere(user, { id: projectId, status: { not: 'ARCHIVED' } }), select: { id: true } });
    if (!project) return NextResponse.json({ error: 'Empreendimento não encontrado' }, { status: 404 });

    const towers = await prisma.tower.findMany({
      where: { projectId },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(towers);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao carregar torres' }, { status: 500 });
  }
}

async function POSTHandler(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, name, floors } = body;

    if (!projectId || !name || !floors) {
      return NextResponse.json({ error: 'Projeto, nome e andares são obrigatórios' }, { status: 400 });
    }
    if (!(await canWriteProject(req, projectId))) return NextResponse.json({ error: 'Sem permissão para este empreendimento' }, { status: 403 });

    const tower = await prisma.tower.create({
      data: {
        projectId,
        name,
        floors: parseInt(floors),
        unitsCount: 0,
      },
    });

    return NextResponse.json(tower, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao criar torre' }, { status: 500 });
  }
}

export const GET = withUserAuth(GETHandler);
export const POST = withUserAuth(POSTHandler);
