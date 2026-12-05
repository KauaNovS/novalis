import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canReadProject, canWriteProject } from '@/lib/api-auth';
import { getUserFromRequest } from '@/lib/auth';
import { projectTenantWhere } from '@/lib/tenant-scope.mjs';

async function GETHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

    const canReadPrivateData = await canReadProject(req, id);
    if (!canReadPrivateData) {
      const publicProject = await prisma.project.findFirst({
        where: { id, status: 'ACTIVE' },
        select: {
          id: true, name: true, slug: true, description: true, projectStage: true,
          address: true, addressNumber: true, neighborhood: true, city: true, state: true,
          deliveryDate: true, imageUrl: true, totalUnits: true, totalTowers: true,
          developer: { select: { id: true, name: true } },
          builder: { select: { id: true, name: true } },
          images: { orderBy: { order: 'asc' } },
        },
      });
      if (!publicProject) return NextResponse.json({ error: 'Projeto não encontrado' }, { status: 404 });
      return NextResponse.json({ ...publicProject, units: [], towers: [], documents: [], isPublicCatalogOnly: true });
    }

    const project = await prisma.project.findFirst({
      where: projectTenantWhere(user, { id, status: { not: 'ARCHIVED' } }),
      include: {
        developer: { select: { id: true, name: true } },
        builder: { select: { id: true, name: true } },
        towers: { include: { units: true } },
        units: true,
        documents: { orderBy: { uploadedAt: 'desc' } },
        images: { orderBy: { order: 'asc' } },
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: 'Projeto não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(project);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao carregar projeto' },
      { status: 500 }
    );
  }
}

async function PUTHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!(await canWriteProject(req, id))) return NextResponse.json({ error: 'Sem permissão para este empreendimento' }, { status: 403 });
    const body = await req.json();
    const {
      name,
      description,
      neighborhood,
      city,
      state,
      zipCode,
      address,
      addressNumber,
      zone,
      status,
      totalUnits,
      totalTowers,
      developerId,
      builderId,
      projectStage,
      deliveryDate,
    } = body;

    if (!name || !city || !state) {
      return NextResponse.json(
        { error: 'Nome, cidade e estado são obrigatórios' },
        { status: 400 }
      );
    }

    const project = await prisma.project.update({
      where: { id },
      data: {
        name,
        description: description || null,
        neighborhood: neighborhood || null,
        city,
        state,
        zipCode: zipCode || null,
        address: address || null,
        addressNumber: addressNumber || null,
        zone: zone || null,
        status: status || 'ACTIVE',
        projectStage: projectStage || null,
        deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
        totalUnits: totalUnits ? parseInt(totalUnits) : 0,
        totalTowers: totalTowers ? parseInt(totalTowers) : 0,
        developerId: developerId || null,
        builderId: builderId || null,
      },
    });

    return NextResponse.json(project);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao atualizar projeto' },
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

    if (!(await canWriteProject(req, id))) return NextResponse.json({ error: 'Sem permissão para este empreendimento' }, { status: 403 });
    await prisma.project.update({ where: { id }, data: { status: 'ARCHIVED' } });
    return NextResponse.json({ success: true, archived: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao excluir projeto' },
      { status: 500 }
    );
  }
}

export const GET = withUserAuth(GETHandler);
export const PUT = withUserAuth(PUTHandler);
export const DELETE = withUserAuth(DELETEHandler);
