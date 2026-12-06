import { withRoles, withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

async function GETHandler(req: NextRequest) {
  try {
    const builders = await prisma.builder.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      select: {
        id: true, name: true, description: true, website: true, logo: true,
        _count: { select: { projects: { where: { status: 'ACTIVE' } } } },
      },
    });
    return NextResponse.json(builders);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

async function POSTHandler(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, legalName, document, description, website, logo } = body;

    if (!name) {
      return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 });
    }

    const builder = await prisma.builder.create({
      data: {
        name,
        legalName: legalName || null,
        document: document || null,
        description: description || null,
        website: website || null,
        logo: logo || null,
      },
    });

    return NextResponse.json(builder, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export const GET = withUserAuth(GETHandler);
export const POST = withRoles(['MASTER'], POSTHandler);
