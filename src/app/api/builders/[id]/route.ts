import { withRoles, withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Buscar construtora com projetos
async function GETHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const builder = await prisma.builder.findFirst({
      where: { id },
      select: {
        id: true, name: true, description: true, website: true, logo: true, active: true,
        projects: {
          where: { status: 'ACTIVE' },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true, name: true, slug: true, description: true, status: true,
            projectStage: true, neighborhood: true, city: true, state: true,
            deliveryDate: true, imageUrl: true, totalUnits: true, totalTowers: true,
            _count: { select: { units: true } },
            developer: {
              select: { id: true, name: true, logo: true },
            },
          },
        },
      },
    });

    if (!builder) {
      return NextResponse.json(
        { error: 'Construtora não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json(builder);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao carregar construtora' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar construtora
async function PUTHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, legalName, document, description, website, logo, active } = body;

    if (!name) {
      return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 });
    }

    const builder = await prisma.builder.update({
      where: { id },
      data: {
        name,
        legalName: legalName || null,
        document: document || null,
        description: description || null,
        website: website || null,
        logo: logo || null,
        active: active !== undefined ? active : true,
      },
    });

    return NextResponse.json(builder);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao atualizar construtora' },
      { status: 500 }
    );
  }
}

// DELETE - Excluir construtora
async function DELETEHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.project.updateMany({
      where: { builderId: id },
      data: { builderId: null },
    });

    await prisma.builder.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao excluir construtora' },
      { status: 500 }
    );
  }
}

export const GET = withUserAuth(GETHandler);
export const PUT = withRoles(['MASTER'], PUTHandler);
export const DELETE = withRoles(['MASTER'], DELETEHandler);
