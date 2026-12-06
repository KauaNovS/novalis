import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import identity from '@/lib/identity-documents.cjs';

async function GETHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
  const details = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      emailVerifiedAt: true, phoneVerifiedAt: true, identityStatus: true, cpfEncrypted: true,
      professionalProfile: { select: { region: true, status: true, creciEncrypted: true, submittedAt: true, verifiedAt: true, reviewNote: true } },
      memberships: { select: { id: true, role: true, status: true, organization: { select: { id: true, name: true, type: true, verificationStatus: true } } }, orderBy: { createdAt: 'asc' } },
    },
  });
  return NextResponse.json({
    ...user,
    emailVerified: Boolean(details?.emailVerifiedAt),
    phoneVerified: Boolean(details?.phoneVerifiedAt),
    identityStatus: details?.identityStatus ?? 'LEGACY',
    cpfRegistered: Boolean(details?.cpfEncrypted),
    professionalProfile: details?.professionalProfile ? {
      region: details.professionalProfile.region,
      status: details.professionalProfile.status,
      creciMasked: details.professionalProfile.creciEncrypted ? identity.maskIdentity(identity.decryptIdentity(details.professionalProfile.creciEncrypted)) : null,
      submittedAt: details.professionalProfile.submittedAt,
      verifiedAt: details.professionalProfile.verifiedAt,
      reviewNote: details.professionalProfile.reviewNote,
    } : null,
    memberships: details?.memberships ?? [],
  });
}

async function PUTHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

  try {
    const body = await req.json();
    const data: { name?: string; email?: string; phone?: string | null; avatar?: string | null; password?: string } = {};
    if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim();
    if (typeof body.email === 'string' && body.email.trim().toLowerCase() !== user.email) {
      return NextResponse.json({ error: 'Para alterar o e-mail, solicite a confirmação do novo endereço.' }, { status: 409 });
    }
    if ((typeof body.phone === 'string' && body.phone !== user.phone) || body.phone === null) {
      return NextResponse.json({ error: 'Para alterar o celular, solicite a confirmação do novo número.' }, { status: 409 });
    }
    if (typeof body.avatar === 'string' || body.avatar === null) data.avatar = body.avatar;

    if (body.currentPassword || body.newPassword) {
      if (typeof body.currentPassword !== 'string' || typeof body.newPassword !== 'string' || body.newPassword.length < 12) {
        return NextResponse.json({ error: 'A nova senha precisa ter pelo menos 12 caracteres e a senha atual é obrigatória' }, { status: 400 });
      }
      const current = await prisma.user.findUnique({ where: { id: user.id }, select: { password: true } });
      if (!current || !(await bcrypt.compare(body.currentPassword, current.password))) {
        return NextResponse.json({ error: 'Senha atual incorreta' }, { status: 400 });
      }
      data.password = await bcrypt.hash(body.newPassword, 12);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data,
      select: { id: true, name: true, email: true, phone: true, role: true, organizationId: true },
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Não foi possível atualizar o perfil' }, { status: 400 });
  }
}

export const GET = withUserAuth(GETHandler);
export const PUT = withUserAuth(PUTHandler);
