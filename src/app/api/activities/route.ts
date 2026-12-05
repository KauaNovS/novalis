import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';

async function GETHandler(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    const { searchParams } = new URL(req.url);
    const dealId = searchParams.get('dealId');
    const clientId = searchParams.get('clientId');

    const where: any = { assignedTo: user.id };
    if (dealId) where.dealId = dealId;
    if (clientId) where.clientId = clientId;

    const activities = await prisma.activity.findMany({
      where,
      include: {
        client: { select: { name: true } },
        deal: { select: { title: true } },
      },
      orderBy: { dueDate: 'asc' },
    });

    return NextResponse.json(activities);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao carregar atividades' }, { status: 500 });
  }
}

async function POSTHandler(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, subject, description, dueDate, clientId, dealId, priority } = body;
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

    if (!type || !subject) {
      return NextResponse.json({ error: 'Tipo e assunto são obrigatórios' }, { status: 400 });
    }
    if (clientId && !(await prisma.client.findFirst({ where: { id: clientId, assignedTo: user.id }, select: { id: true } }))) {
      return NextResponse.json({ error: 'Cliente não encontrado' }, { status: 404 });
    }
    if (dealId && !(await prisma.deal.findFirst({ where: { id: dealId, assignedTo: user.id }, select: { id: true } }))) {
      return NextResponse.json({ error: 'Negócio não encontrado' }, { status: 404 });
    }
    const parsedDueDate = dueDate ? new Date(dueDate) : null;
    if (parsedDueDate && Number.isNaN(parsedDueDate.getTime())) {
      return NextResponse.json({ error: 'Data inválida' }, { status: 400 });
    }

    const activity = await prisma.activity.create({
      data: {
        type,
        subject,
        description: description || null,
        dueDate: parsedDueDate,
        clientId: clientId || null,
        dealId: dealId || null,
        assignedTo: user.id,
        createdBy: user.id,
        priority: priority || 'MEDIUM',
      },
    });

    return NextResponse.json(activity, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao criar atividade' }, { status: 500 });
  }
}

export const GET = withUserAuth(GETHandler);
export const POST = withUserAuth(POSTHandler);
