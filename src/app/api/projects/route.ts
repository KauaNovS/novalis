import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { addXP } from '@/lib/gamification';
import { createNotification } from '@/lib/notifications';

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
        neighborhood: true, city: true, state: true,
        deliveryDate: true, imageUrl: true, createdAt: true,
        organization: { select: { id: true, name: true } },
        developer: { select: { id: true, name: true } },
        builder: { select: { id: true, name: true } },
      },
    });
    const types = projects.length ? await prisma.unit.groupBy({
      by: ['projectId', 'typology', 'bedrooms'],
      where: { projectId: { in: projects.map((project) => project.id) }, status: { not: 'ARCHIVED' } },
      _min: { area: true },
      _max: { area: true },
    }) : [];
    const typologiesByProject = new Map<string, Array<{ typology: string | null; bedrooms: number; minArea: number; maxArea: number }>>();
    for (const item of types) {
      const entries = typologiesByProject.get(item.projectId) || [];
      entries.push({ typology: item.typology, bedrooms: item.bedrooms, minArea: item._min.area || 0, maxArea: item._max.area || 0 });
      typologiesByProject.set(item.projectId, entries);
    }
    return NextResponse.json(projects.map((project) => ({ ...project, typologies: typologiesByProject.get(project.id) || [] })));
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
      totalFloors,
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

    const requestedOrganizationId = user.role === 'MASTER' && typeof body.organizationId === 'string' ? body.organizationId : user.organizationId;
    const organizationMembership = requestedOrganizationId ? await prisma.organizationMembership.findFirst({
      where: { userId: user.id, organizationId: requestedOrganizationId, status: 'APPROVED', role: { in: ['OWNER', 'ADMIN', 'PROJECT_MANAGER'] }, organization: { active: true, verificationStatus: 'APPROVED', type: { in: ['DEVELOPER', 'BUILDER'] } } },
      select: { organizationId: true },
    }) : null;
    const organizationId = user.role === 'MASTER' && requestedOrganizationId ? requestedOrganizationId : organizationMembership?.organizationId;
    if (!organizationId) return NextResponse.json({ error: 'Somente uma incorporadora ou construtora aprovada, com perfil autorizado, pode cadastrar empreendimentos.' }, { status: 403 });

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
          floors: totalFloors ? Math.max(1, parseInt(totalFloors, 10)) : 1,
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
