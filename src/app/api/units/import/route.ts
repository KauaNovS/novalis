import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { userHasProjectPermission } from '@/lib/organization-access';
import { getUserFromRequest } from '@/lib/auth';

async function POSTHandler(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, towerName, towerId, units } = body;

    if (!projectId && !towerId) {
      return NextResponse.json(
        { error: 'Informe projectId ou towerId' },
        { status: 400 }
      );
    }

    if (!Array.isArray(units) || units.length === 0) {
      return NextResponse.json(
        { error: 'Lista de unidades vazia ou inválida' },
        { status: 400 }
      );
    }
    const towerForScope = towerId ? await prisma.tower.findUnique({ where: { id: towerId }, select: { id: true, projectId: true } }) : null;
    const scopedProjectId = projectId || towerForScope?.projectId;
    const user = await getUserFromRequest(req);
    if (!user || !scopedProjectId || (user.role !== 'MASTER' && !(await userHasProjectPermission(user.id, scopedProjectId, 'inventory.write')))) return NextResponse.json({ error: 'Sem permissão para alterar o estoque deste empreendimento.' }, { status: 403 });
    if (user.role !== 'MASTER' && units.some((unit: any) => unit.currentPrice != null) && !(await userHasProjectPermission(user.id, scopedProjectId, 'pricing.write'))) return NextResponse.json({ error: 'Sem permissão para importar preços neste empreendimento.' }, { status: 403 });
    if (towerForScope && projectId && towerForScope.projectId !== projectId) return NextResponse.json({ error: 'Torre não pertence ao empreendimento informado' }, { status: 400 });

    // Resolver a torre
    let towerIdFinal = towerId;
    if (!towerIdFinal) {
      if (!towerName) {
        return NextResponse.json(
          { error: 'Informe towerName quando towerId não for passado' },
          { status: 400 }
        );
      }

      let tower = await prisma.tower.findFirst({
        where: { projectId, name: towerName },
      });

      if (!tower) {
        tower = await prisma.tower.create({
          data: {
            projectId,
            name: towerName,
            floors: 1,
            unitsCount: 0,
          },
        });
      }
      towerIdFinal = tower.id;
    }

    const createData = units.map((unit: any) => ({
      projectId: scopedProjectId,
      towerId: towerIdFinal,
      unitNumber: unit.unitNumber,
      floor: parseInt(unit.floor) || 1,
      typology: unit.typology || null,
      topology: unit.topology || null,
      bedrooms: parseInt(unit.bedrooms) || 0,
      area: parseFloat(unit.area) || 0,
      parkingSpaces: parseInt(unit.parkingSpaces) || 0,
      status: unit.status || 'UNKNOWN',
      currentPrice: unit.currentPrice ? parseFloat(unit.currentPrice) : null,
      pricePerSquareMeter:
        unit.currentPrice && unit.area
          ? parseFloat(unit.currentPrice) / parseFloat(unit.area)
          : null,
    }));

    const result = await prisma.unit.createMany({
      data: createData,
    });

    return NextResponse.json({
      success: true,
      imported: result.count,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao importar unidades' },
      { status: 500 }
    );
  }
}

export const POST = withUserAuth(POSTHandler);
