import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';

async function POSTHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const user = await getUserFromRequest(req);

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const client = await prisma.client.findFirst({ where: { id, assignedTo: user.id }, select: { id: true } });
    if (!client) return NextResponse.json({ error: 'Cliente não encontrado' }, { status: 404 });

    const { type, contactMode, answered, success, blocked, reason, notes } = body;

    const interaction = await prisma.clientInteraction.create({
      data: {
        clientId: id,
        type,
        contactType: contactMode || null,
        notes: notes || null,
        success: success || null,
        level: answered ? 'COMPLETED' : 'PENDING',
        answered: answered ?? null,
        blocked: blocked ?? null,
        reason: reason || null,
        createdBy: user.id,
      },
    });

    return NextResponse.json(interaction, { status: 201 });
  } catch (error: any) {
    console.error('Erro ao criar interação:', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao criar interação' },
      { status: 500 }
    );
  }
}

async function GETHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    const client = await prisma.client.findFirst({ where: { id, assignedTo: user.id }, select: { id: true } });
    if (!client) return NextResponse.json({ error: 'Cliente não encontrado' }, { status: 404 });

    const interactions = await prisma.clientInteraction.findMany({
      where: { clientId: id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(interactions);
  } catch (error: any) {
    console.error('Erro ao buscar interações:', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao buscar interações' },
      { status: 500 }
    );
  }
}

export const GET = withUserAuth(GETHandler);
export const POST = withUserAuth(POSTHandler);
