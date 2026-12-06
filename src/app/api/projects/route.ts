import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { addXP } from '@/lib/gamification';
import { createNotification } from '@/lib/notifications';
import { projectTenantWhere } from '@/lib/tenant-scope.mjs';

async function GETHandler(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    const projects = await prisma.project.findMany({
      // ACTIVE é a ficha pública do catálogo; DRAFT e dados internos ficam no tenant.
      where: user.role === 'MASTER'
        ? { status: { not: 'ARCHIVED' } }
        : { status: 'ACTIVE' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, name: true, slug: true, description: true, status: true, projectStage: true,
        address: true, addressNumber: true, neighborhood: true, city: true, state: true,
        deliveryDate: true, imageUrl: true, totalUnits: true, totalTowers: true, createdAt: true,
        _count: { select: { units: true, towers: true } },
        developer: { select: { id: true, name: true } },
        builder: { select: { id: true, name: true } },
      },
    });
    return NextResponse.json(projects);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao carregar projetos' },
      { status: 500 }
    );
  }
}

async function POSTHandler(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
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

    const slug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const organizationId = user.role === 'MASTER' && body.organizationId ? body.organizationId : user.organizationId;
    if (!organizationId) return NextResponse.json({ error: 'Associe sua conta a uma organização antes de cadastrar empreendimentos' }, { status: 403 });

    const project = await prisma.project.create({
      data: {
        name,
        slug,
        description: description || null,
        neighborhood: neighborhood || null,
        city,
        state,
        zipCode: zipCode || null,
        address: address || null,
        addressNumber: addressNumber || null,
        zone: zone || null,
        status: 'ACTIVE',
        projectStage: projectStage || null,
        deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
        totalUnits: totalUnits ? parseInt(totalUnits) : 0,
        totalTowers: totalTowers ? parseInt(totalTowers) : 0,
        developerId: developerId || null,
        builderId: builderId || null,
        organizationId,
      },
    });

    const numTowers = totalTowers ? parseInt(totalTowers) : 0;
    for (let i = 1; i <= numTowers; i++) {
      await prisma.tower.create({
        data: {
          projectId: project.id,
          name: `Torre ${i}`,
          floors: 1,
          unitsCount: 0,
        },
      });
    }

    await addXP(user.id, 'create_project');
    await createNotification(user.id, 'Novo empreendimento', `O empreendimento ${project.name} foi cadastrado.`);

    return NextResponse.json(project, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao criar projeto' },
      { status: 500 }
    );
  }
}

export const GET = withUserAuth(GETHandler);
export const POST = withUserAuth(POSTHandler);
