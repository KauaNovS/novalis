import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canReadUnit } from '@/lib/api-auth';
import { getUserFromRequest } from '@/lib/auth';
import { userHasProjectPermission } from '@/lib/organization-access';

async function GETHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!(await canReadUnit(req, id))) return NextResponse.json({ error: 'Unidade não encontrada' }, { status: 404 });

    const unit = await prisma.unit.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, name: true } },
        tower: { select: { id: true, name: true } },
      },
    });

    if (!unit) {
      return NextResponse.json({ error: 'Unidade não encontrada' }, { status: 404 });
    }

    const user = await getUserFromRequest(req);
    const canReadPrices = user?.role === 'MASTER' || (user ? await userHasProjectPermission(user.id, unit.projectId, 'pricing.read') : false);
    if (!canReadPrices) {
      const privatePriceFields = new Set(['currentPrice', 'pricePerSquareMeter', 'documentPricePerSquareMeter', 'calculatedPricePerSquareMeter']);
      const safeUnit = Object.fromEntries(Object.entries(unit).filter(([key]) => !privatePriceFields.has(key)));
      return NextResponse.json(safeUnit);
    }
    return NextResponse.json(unit);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

async function PUTHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
    const current = await prisma.unit.findUnique({ where: { id }, select: { id: true, projectId: true, unitNumber: true, floor: true, typology: true, topology: true, bedrooms: true, area: true, parkingSpaces: true, status: true, currentPrice: true, pricePerSquareMeter: true, floorplanUrl: true } });
    if (!current) return NextResponse.json({ error: 'Unidade não encontrada' }, { status: 404 });
    const body = await req.json();
    const inventoryFields = ['unitNumber', 'floor', 'typology', 'topology', 'bedrooms', 'area', 'parkingSpaces', 'status'];
    const pricingFields = ['currentPrice', 'pricePerSquareMeter'];
    const documentFields = ['floorplanUrl'];
    const inventoryChanged = inventoryFields.some((field) => Object.hasOwn(body, field));
    const pricingChanged = pricingFields.some((field) => Object.hasOwn(body, field));
    const documentsChanged = documentFields.some((field) => Object.hasOwn(body, field));
    if (!inventoryChanged && !pricingChanged && !documentsChanged) return NextResponse.json({ error: 'Nenhum campo editável foi enviado.' }, { status: 400 });
    if (user.role !== 'MASTER' && inventoryChanged && !(await userHasProjectPermission(user.id, current.projectId, 'inventory.write'))) return NextResponse.json({ error: 'Seu perfil não pode editar estoque e disponibilidade.' }, { status: 403 });
    if (user.role !== 'MASTER' && pricingChanged && !(await userHasProjectPermission(user.id, current.projectId, 'pricing.write'))) return NextResponse.json({ error: 'Seu perfil não pode editar preços.' }, { status: 403 });
    if (user.role !== 'MASTER' && documentsChanged && !(await userHasProjectPermission(user.id, current.projectId, 'documents.upload'))) return NextResponse.json({ error: 'Seu perfil não pode alterar materiais de unidades.' }, { status: 403 });

    const data: Record<string, unknown> = {};
    if (Object.hasOwn(body, 'unitNumber')) data.unitNumber = String(body.unitNumber).trim().slice(0, 40);
    if (Object.hasOwn(body, 'floor')) data.floor = Number.parseInt(body.floor, 10);
    if (Object.hasOwn(body, 'typology')) data.typology = body.typology ? String(body.typology).slice(0, 80) : null;
    if (Object.hasOwn(body, 'topology')) data.topology = body.topology ? String(body.topology).slice(0, 80) : null;
    if (Object.hasOwn(body, 'bedrooms')) data.bedrooms = Number.parseInt(body.bedrooms, 10);
    if (Object.hasOwn(body, 'area')) data.area = Number(body.area);
    if (Object.hasOwn(body, 'parkingSpaces')) data.parkingSpaces = Number.parseInt(body.parkingSpaces, 10);
    if (Object.hasOwn(body, 'status')) data.status = String(body.status).toUpperCase();
    if (Object.hasOwn(body, 'currentPrice')) data.currentPrice = body.currentPrice == null ? null : Number(body.currentPrice);
    if (Object.hasOwn(body, 'pricePerSquareMeter')) data.pricePerSquareMeter = body.pricePerSquareMeter == null ? null : Number(body.pricePerSquareMeter);
    if (Object.hasOwn(body, 'floorplanUrl')) data.floorplanUrl = body.floorplanUrl ? String(body.floorplanUrl).slice(0, 2048) : null;
    if (['floor', 'bedrooms', 'parkingSpaces'].some((field) => Object.hasOwn(data, field) && (!Number.isInteger(data[field]) || Number(data[field]) < 0))
      || (Object.hasOwn(data, 'area') && (!Number.isFinite(Number(data.area)) || Number(data.area) <= 0))
      || ['currentPrice', 'pricePerSquareMeter'].some((field) => Object.hasOwn(data, field) && data[field] != null && (!Number.isFinite(Number(data[field])) || Number(data[field]) < 0))
      || (Object.hasOwn(data, 'status') && !['AVAILABLE', 'RESERVED', 'SOLD', 'PERMUTA', 'BLOCKED', 'UNAVAILABLE', 'UNKNOWN'].includes(String(data.status)))) {
      return NextResponse.json({ error: 'Um ou mais valores numéricos são inválidos.' }, { status: 400 });
    }

    const unit = await prisma.$transaction(async (tx) => {
      const updated = await tx.unit.update({ where: { id }, data });
      if (Object.hasOwn(data, 'currentPrice') && data.currentPrice !== current.currentPrice) await tx.priceHistory.create({ data: { unitId: id, oldPrice: current.currentPrice, newPrice: data.currentPrice as number | null, changedBy: user.id } });
      if (Object.hasOwn(data, 'status') && data.status !== current.status) await tx.statusHistory.create({ data: { unitId: id, oldStatus: current.status, newStatus: String(data.status), changedBy: user.id } });
      return updated;
    });

    return NextResponse.json(unit);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao atualizar unidade' },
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

    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
    const unit = await prisma.unit.findUnique({ where: { id }, select: { projectId: true, status: true } });
    if (!unit) return NextResponse.json({ error: 'Unidade não encontrada.' }, { status: 404 });
    if (user.role !== 'MASTER' && !(await userHasProjectPermission(user.id, unit.projectId, 'projects.manage'))) return NextResponse.json({ error: 'Somente gestores do projeto podem arquivar unidades.' }, { status: 403 });
    await prisma.$transaction([
      prisma.unit.update({ where: { id }, data: { status: 'ARCHIVED' } }),
      prisma.statusHistory.create({ data: { unitId: id, oldStatus: unit.status, newStatus: 'ARCHIVED', changedBy: user.id } }),
    ]);
    return NextResponse.json({ success: true, archived: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao excluir unidade' },
      { status: 500 }
    );
  }
}

export const GET = withUserAuth(GETHandler);
export const PUT = withUserAuth(PUTHandler);
export const DELETE = withUserAuth(DELETEHandler);
