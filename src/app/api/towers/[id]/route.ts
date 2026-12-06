import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canWriteProject } from '@/lib/api-auth';

async function PUTHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await prisma.tower.findUnique({ where: { id }, select: { projectId: true } });
    if (!existing) return NextResponse.json({ error: 'Torre não encontrada' }, { status: 404 });
    if (!(await canWriteProject(req, existing.projectId))) return NextResponse.json({ error: 'Sem permissão para este empreendimento' }, { status: 403 });
    const body = await req.json();
    const { name, floors } = body;

    if (!name || !floors) {
      return NextResponse.json(
        { error: 'Nome e andares são obrigatórios' },
        { status: 400 }
      );
    }

    const tower = await prisma.tower.update({
      where: { id },
      data: {
        name,
        floors: parseInt(floors),
      },
    });

    return NextResponse.json(tower);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao atualizar torre' },
      { status: 500 }
    );
  }
}

async function DELETEHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.tower.findUnique({ where: { id }, select: { projectId: true } });
    if (!existing) return NextResponse.json({ error: 'Torre não encontrada' }, { status: 404 });
    if (!(await canWriteProject(req, existing.projectId))) return NextResponse.json({ error: 'Sem permissão para este empreendimento' }, { status: 403 });
    return NextResponse.json({ error: 'Exclusão desativada para preservar unidades e histórico vinculados' }, { status: 409 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao excluir torre' },
      { status: 500 }
    );
  }
}

export const PUT = withUserAuth(PUTHandler);
export const DELETE = withUserAuth(DELETEHandler);
