import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import identity from '@/lib/identity-documents.cjs';

export async function GET(req: NextRequest) {
  const reviewer = await getUserFromRequest(req);
  if (!reviewer || reviewer.role !== 'MASTER') return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  const organizations = await prisma.organization.findMany({
    where: { verificationStatus: 'PENDING' },
    select: {
      id: true, name: true, legalName: true, type: true, cnpjEncrypted: true, createdAt: true,
      memberships: { where: { role: 'OWNER' }, select: { user: { select: { id: true, name: true, email: true, phone: true } } } },
    },
    orderBy: { createdAt: 'asc' },
  });
  return NextResponse.json(organizations.map(({ cnpjEncrypted, ...organization }) => ({
    ...organization,
    cnpj: cnpjEncrypted ? identity.decryptIdentity(cnpjEncrypted) : null,
  })));
}
