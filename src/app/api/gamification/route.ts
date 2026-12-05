import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';

async function GETHandler(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    const profiles = await prisma.gamificationProfile.findMany({
      where: user.role === 'MASTER' ? {} : user.organizationId
        ? { user: { organizationId: user.organizationId } }
        : { user: { id: { in: [] } } },
      include: {
        user: {
          select: { name: true },
        },
      },
      orderBy: { totalXp: 'desc' },
    });

    return NextResponse.json(profiles);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao carregar ranking' },
      { status: 500 }
    );
  }
}

export const GET = withUserAuth(GETHandler);
