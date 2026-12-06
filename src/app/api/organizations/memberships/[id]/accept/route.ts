import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  const { id } = await params;
  const membership = await prisma.organizationMembership.findFirst({ where: { id, userId: user.id, status: 'PENDING', organization: { active: true, verificationStatus: 'APPROVED' } }, select: { id: true, role: true } });
  if (!membership) return NextResponse.json({ error: 'Convite indisponível.' }, { status: 404 });
  const identity = await prisma.user.findUnique({ where: { id: user.id }, select: { identityStatus: true, emailVerifiedAt: true, phoneVerifiedAt: true, professionalProfile: { select: { status: true } } } });
  if (identity?.identityStatus === 'PENDING' && (!identity.emailVerifiedAt || !identity.phoneVerifiedAt)) return NextResponse.json({ error: 'Confirme seus contatos antes de aceitar.' }, { status: 409 });
  if (membership.role === 'BROKER' && identity?.professionalProfile?.status !== 'VERIFIED') return NextResponse.json({ error: 'Este convite exige CRECI verificado.' }, { status: 409 });
  await prisma.organizationMembership.update({ where: { id }, data: { status: 'APPROVED' } });
  return NextResponse.json({ success: true, message: 'Vínculo aceito.' });
}
