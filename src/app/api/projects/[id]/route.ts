import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canWriteProject } from '@/lib/api-auth';
import { getUserFromRequest } from '@/lib/auth';
import { userHasProjectPermission } from '@/lib/organization-access';

async function GETHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

    const project = await prisma.project.findFirst({ where: { id, status: { not: 'ARCHIVED' } }, select: {
      id: true, name: true, slug: true, description: true, status: true, projectStage: true,
      address: true, addressNumber: true, zipCode: true, zone: true,
      neighborhood: true, city: true, state: true, deliveryDate: true, imageUrl: true,
      totalUnits: true, totalTowers: true,
      organization: { select: { id: true, name: true, type: true } },
      developer: { select: { id: true, name: true } }, builder: { select: { id: true, name: true } },
    } });
    if (!project) return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 });
    const canManage = user.role === 'MASTER' || await userHasProjectPermission(user.id, id, 'projects.manage');
    const canInventory = user.role === 'MASTER' || await userHasProjectPermission(user.id, id, 'inventory.read');
    const canPrices = user.role === 'MASTER' || await userHasProjectPermission(user.id, id, 'pricing.read');
    const canDocuments = user.role === 'MASTER' || await userHasProjectPermission(user.id, id, 'documents.read');
    const hasPrivateAccess = canManage || canInventory || canPrices || canDocuments;
    if (!hasPrivateAccess) {
      if (project.status !== 'ACTIVE') return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 });
      return NextResponse.json({ id: project.id, name: project.name, slug: project.slug, description: project.description, neighborhood: project.neighborhood, city: project.city, state: project.state, deliveryDate: project.deliveryDate, imageUrl: project.imageUrl, developer: project.developer, builder: project.builder, organization: project.organization, typologies: await prisma.unit.groupBy({ by: ['typology', 'bedrooms'], where: { projectId: id, status: { not: 'ARCHIVED' } }, _min: { area: true }, _max: { area: true } }).then((rows) => rows.map((row) => ({ typology: row.typology, bedrooms: row.bedrooms, minArea: row._min.area, maxArea: row._max.area }))), isPublicCatalogOnly: true });
    }
    const [units, towers, documents, images, plants] = await Promise.all([
      canInventory ? prisma.unit.findMany({ where: { projectId: id, status: { not: 'ARCHIVED' } }, orderBy: [{ floor: 'asc' }, { unitNumber: 'asc' }], include: {
        tower: { select: { id: true, name: true } },
        planta: { select: { id: true, nome: true, final: true, areaM2: true, tipologia: true, andares: true, opcao: true, imagemPlanta: true, imagemPerspectiva: true } },
        evidencias: { where: { campo: canPrices ? { in: ['statusEspelho', 'precoTabelaNov2026'] } : 'statusEspelho' }, select: { campo: true, valor: true, origem: true, pagina: true, confianca: true }, orderBy: { createdAt: 'desc' } },
      } }) : Promise.resolve([]),
      canInventory ? prisma.tower.findMany({ where: { projectId: id }, orderBy: { name: 'asc' }, select: { id: true, name: true, floors: true, unitsCount: true } }) : Promise.resolve([]),
      canDocuments ? prisma.document.findMany({ where: { projectId: id, status: { not: 'ARCHIVED' } }, orderBy: { uploadedAt: 'desc' }, select: { id: true, name: true, type: true, mimeType: true, size: true, status: true, category: true, reviewStatus: true, version: true, uploadedAt: true, publishedAt: true } }) : Promise.resolve([]),
      prisma.projectImage.findMany({ where: { projectId: id }, orderBy: { order: 'asc' }, select: { id: true, url: true, order: true } }),
      canInventory ? prisma.planta.findMany({ where: { projectId: id }, orderBy: [{ final: 'asc' }, { areaM2: 'asc' }, { nome: 'asc' }], select: { id: true, nome: true, final: true, areaM2: true, tipologia: true, andares: true, opcao: true, imagemPlanta: true, imagemPerspectiva: true } }) : Promise.resolve([]),
    ]);
    const mappedUnits = units.map(({ evidencias, ...unit }) => ({
      ...unit,
      mirrorCode: evidencias.find((evidence) => evidence.campo === 'statusEspelho')?.valor ?? null,
      priceEvidence: canPrices ? evidencias.find((evidence) => evidence.campo === 'precoTabelaNov2026') ?? null : null,
    }));
    const safeUnits = canPrices ? mappedUnits : mappedUnits.map(({
      currentPrice,
      pricePerSquareMeter,
      documentPricePerSquareMeter,
      calculatedPricePerSquareMeter,
      ...unit
    }) => {
      void currentPrice;
      void pricePerSquareMeter;
      void documentPricePerSquareMeter;
      void calculatedPricePerSquareMeter;
      return unit;
    });
    const towersWithUnits = towers.map((tower) => ({
      ...tower,
      units: safeUnits.filter((unit) => unit.tower?.id === tower.id),
    }));
    return NextResponse.json({ ...project, units: safeUnits, towers: towersWithUnits, documents, images, plants, permissions: { inventory: canInventory, pricing: canPrices, documents: canDocuments, projectManagement: canManage } });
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
