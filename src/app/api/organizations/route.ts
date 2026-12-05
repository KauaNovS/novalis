import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';

async function GETHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

    const orgs = await prisma.organization.findMany({
    where: user.role === 'MASTER' ? {} : user.organizationId ? { id: user.organizationId } : { id: { in: [] } },
    select: {
      id: true,
      name: true,
      type: true,
    },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json(orgs);
}

export const GET = withUserAuth(GETHandler);
