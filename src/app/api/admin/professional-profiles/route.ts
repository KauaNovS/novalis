import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import identity from '@/lib/identity-documents.cjs';

export async function GET(req: NextRequest) {
  const reviewer = await getUserFromRequest(req);
  if (!reviewer || reviewer.role !== 'MASTER') return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  const profiles = await prisma.professionalProfile.findMany({
    where: { status: 'PENDING' },
    select: { id: true, userId: true, creciEncrypted: true, region: true, status: true, submittedAt: true, user: { select: { name: true, email: true, identityStatus: true, emailVerifiedAt: true, phoneVerifiedAt: true } } },
    orderBy: { submittedAt: 'asc' },
  });
  return NextResponse.json(profiles.map(({ creciEncrypted, ...profile }) => ({ ...profile, creci: identity.decryptIdentity(creciEncrypted) })));
}
