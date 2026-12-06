import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const reviewer = await getUserFromRequest(req);
  if (!reviewer || reviewer.role !== 'MASTER') return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  try {
    const { id } = await params;
    const body = await req.json();
    if (!['APPROVED', 'REJECTED'].includes(body.status) || typeof body.note !== 'string' || body.note.trim().length > 1000) {
      return NextResponse.json({ error: 'Informe uma decisão e observação válida.' }, { status: 400 });
    }
    const organization = await prisma.organization.findUnique({ where: { id }, select: { id: true, verificationStatus: true } });
    if (!organization) return NextResponse.json({ error: 'Empresa não encontrada.' }, { status: 404 });
    if (organization.verificationStatus !== 'PENDING') return NextResponse.json({ error: 'Esta solicitação já foi analisada.' }, { status: 409 });
    const now = new Date();
    await prisma.$transaction([
      prisma.organization.update({ where: { id }, data: { verificationStatus: body.status, active: body.status === 'APPROVED' } }),
      prisma.organizationMembership.updateMany({ where: { organizationId: id, role: 'OWNER', status: 'PENDING' }, data: { status: body.status } }),
      prisma.organizationReview.create({ data: { organizationId: id, reviewerId: reviewer.id, status: body.status, note: body.note.trim() || null, createdAt: now } }),
    ]);
    return NextResponse.json({ success: true, status: body.status });
  } catch {
    return NextResponse.json({ error: 'Não foi possível revisar o cadastro agora.' }, { status: 500 });
  }
}
