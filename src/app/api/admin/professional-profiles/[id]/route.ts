import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const reviewer = await getUserFromRequest(req);
  if (!reviewer || reviewer.role !== 'MASTER') return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  try {
    const { id } = await params;
    const body = await req.json();
    if (!['VERIFIED', 'REJECTED'].includes(body.status) || typeof body.reviewNote !== 'string' || body.reviewNote.trim().length > 1000) {
      return NextResponse.json({ error: 'Informe uma decisão e uma observação válida.' }, { status: 400 });
    }
    const profile = await prisma.professionalProfile.findUnique({ where: { id }, select: { id: true, userId: true } });
    if (!profile) return NextResponse.json({ error: 'Solicitação não encontrada.' }, { status: 404 });
    await prisma.$transaction([
      prisma.professionalProfile.update({ where: { id }, data: { status: body.status, verifiedAt: body.status === 'VERIFIED' ? new Date() : null, reviewedById: reviewer.id, reviewNote: body.reviewNote.trim() || null } }),
      prisma.user.update({ where: { id: profile.userId }, data: body.status === 'VERIFIED' ? { role: 'BROKER', userType: 'BROKER' } : { role: 'CLIENT', userType: 'INDIVIDUAL' } }),
    ]);
    return NextResponse.json({ success: true, status: body.status });
  } catch {
    return NextResponse.json({ error: 'Não foi possível atualizar a solicitação.' }, { status: 500 });
  }
}
