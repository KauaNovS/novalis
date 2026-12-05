import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { addXP } from '@/lib/gamification';
import { canReadUnit } from '@/lib/api-auth';

async function GETHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    const deal = await prisma.deal.findFirst({
      where: { id, assignedTo: user.id },
      include: {
        client: { select: { name: true } },
        assignedUser: { select: { name: true } },
        unit: {
          select: {
            unitNumber: true,
            project: { select: { name: true } },
          },
        },
        activities: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!deal) {
      return NextResponse.json({ error: 'Negócio não encontrado' }, { status: 404 });
    }

    if (deal.unitId && !(await canReadUnit(req, deal.unitId))) {
      return NextResponse.json({ ...deal, unit: null });
    }

    return NextResponse.json(deal);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao carregar negócio' },
      { status: 500 }
    );
  }
}

async function PATCHHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { stage } = body;

    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const existing = await prisma.deal.findFirst({ where: { id, assignedTo: user.id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: 'Negócio não encontrado' }, { status: 404 });
    const data: Record<string, unknown> = {};
    for (const field of ['title', 'stage', 'value', 'probability', 'unitId'] as const) {
      if (field in body) data[field] = body[field];
    }
    if (typeof body.unitId === 'string' && body.unitId && !(await canReadUnit(req, body.unitId))) {
      return NextResponse.json({ error: 'Unidade não encontrada' }, { status: 404 });
    }
    if (body.unitId !== undefined && body.unitId !== null && typeof body.unitId !== 'string') {
      return NextResponse.json({ error: 'Unidade inválida' }, { status: 400 });
    }
    const deal = await prisma.deal.update({ where: { id }, data });

    if (user && stage === 'CLOSED_WON') {
      await addXP(user.id, 'close_deal');
    }

    return NextResponse.json(deal);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao atualizar negócio' },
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
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const existing = await prisma.deal.findFirst({ where: { id, assignedTo: user.id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: 'Negócio não encontrado' }, { status: 404 });
    await prisma.deal.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao excluir negócio' },
      { status: 500 }
    );
  }
}

export const GET = withUserAuth(GETHandler);
export const PATCH = withUserAuth(PATCHHandler);
export const DELETE = withUserAuth(DELETEHandler);
