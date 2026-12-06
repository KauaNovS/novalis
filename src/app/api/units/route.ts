import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { getProjectIdsWithPermission, userHasProjectPermission } from '@/lib/organization-access';

async function GETHandler(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;
    const projectId = searchParams.get('projectId') || undefined;
    const search = searchParams.get('search') || undefined;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    const projectIds = user.role === 'MASTER'
      ? (await prisma.project.findMany({ where: { status: { not: 'ARCHIVED' } }, select: { id: true } })).map((project) => project.id)
      : await getProjectIdsWithPermission(user.id, 'inventory.read');
    const where: any = { status: { not: 'ARCHIVED' }, project: { is: { status: { not: 'ARCHIVED' } } }, projectId: { in: projectIds } };

    if (status === 'ARCHIVED') return NextResponse.json({ error: 'Unidades arquivadas não estão disponíveis nesta consulta.' }, { status: 400 });
    if (status) where.status = status;
    if (projectId) where.projectId = { in: projectIds.filter((id) => id === projectId) };
    if (search) {
      where.OR = [
        { unitNumber: { contains: search } },
        { project: { name: { contains: search } } },
        { tower: { name: { contains: search } } },
      ];
    }

    const total = await prisma.unit.count({ where });

    const units = await prisma.unit.findMany({
      where,
      include: {
        project: { select: { name: true } },
        tower: { select: { name: true } },
      },
      orderBy: [
        { project: { name: 'asc' } },
        { tower: { name: 'asc' } },
        { floor: 'asc' },
        { unitNumber: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    });

    const pricingProjectIds = user.role === 'MASTER'
      ? projectIds
      : await getProjectIdsWithPermission(user.id, 'pricing.read');
    const safeUnits = units.map((unit) => {
      if (pricingProjectIds.includes(unit.projectId)) return unit;
      const { currentPrice, pricePerSquareMeter, documentPricePerSquareMeter, calculatedPricePerSquareMeter, ...withoutPrice } = unit;
      return withoutPrice;
    });

    return NextResponse.json({
      data: safeUnits,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao carregar unidades' },
      { status: 500 }
    );
  }
}

async function POSTHandler(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      projectId,
      towerId,
      unitNumber,
      floor,
      typology,
      bedrooms,
      area,
      parkingSpaces,
      status,
      currentPrice,
    } = body;

    if (!projectId || !towerId || !unitNumber || !floor || !area) {
      return NextResponse.json(
        { error: 'Projeto, torre, número da unidade, andar e área são obrigatórios' },
        { status: 400 }
      );
    }
    const user = await getUserFromRequest(req);
    if (!user || (user.role !== 'MASTER' && !(await userHasProjectPermission(user.id, projectId, 'inventory.write')))) return NextResponse.json({ error: 'Sem permissão para cadastrar estoque neste empreendimento.' }, { status: 403 });
    if (currentPrice != null && user.role !== 'MASTER' && !(await userHasProjectPermission(user.id, projectId, 'pricing.write'))) return NextResponse.json({ error: 'Sem permissão para cadastrar preço neste empreendimento.' }, { status: 403 });
    const tower = await prisma.tower.findFirst({ where: { id: towerId, projectId }, select: { id: true } });
    if (!tower) return NextResponse.json({ error: 'Torre não pertence ao empreendimento informado' }, { status: 400 });

    const pricePerSquareMeter = currentPrice ? currentPrice / area : null;

    const unit = await prisma.unit.create({
      data: {
        projectId,
        towerId,
        unitNumber,
        floor: parseInt(floor),
        typology: typology || null,
        bedrooms: bedrooms ? parseInt(bedrooms) : 0,
        area: parseFloat(area),
        parkingSpaces: parkingSpaces ? parseInt(parkingSpaces) : 0,
        status: status || 'UNKNOWN',
        currentPrice: currentPrice ? parseFloat(currentPrice) : null,
        pricePerSquareMeter,
      },
    });

    return NextResponse.json(unit, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao criar unidade' },
      { status: 500 }
    );
  }
}

export const GET = withUserAuth(GETHandler);
export const POST = withUserAuth(POSTHandler);
