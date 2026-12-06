import { withPartnerAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getPartnerFromRequest } from '@/lib/auth';

async function GETHandler(req: NextRequest) {
  const partner = await getPartnerFromRequest(req);
  if (!partner) return NextResponse.json({ error: 'Empresa não autenticada' }, { status: 401 });
  const projects = await prisma.partnerProject.findMany({
    where: { companyId: partner.id },
    select: { id: true, name: true, description: true, status: true, createdAt: true, companyId: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(projects);
}

async function POSTHandler(req: NextRequest) {
  const partner = await getPartnerFromRequest(req);
  if (!partner) return NextResponse.json({ error: 'Empresa não autenticada' }, { status: 401 });
  try {
    const { name, description } = await req.json();
    if (typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 });
    }
    const project = await prisma.partnerProject.create({
      data: { companyId: partner.id, name: name.trim(), description: typeof description === 'string' ? description.trim() : null },
      select: { id: true, name: true, description: true, status: true, createdAt: true, companyId: true },
    });
    return NextResponse.json(project, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Não foi possível registrar o empreendimento' }, { status: 400 });
  }
}

export const GET = withPartnerAuth(GETHandler);
export const POST = withPartnerAuth(POSTHandler);
