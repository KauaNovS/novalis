import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { Prisma } from '@prisma/client';
import { checkRateLimit } from '@/lib/rate-limit';
import identity from '@/lib/identity-documents.cjs';

async function GETHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const orgs = await prisma.organization.findMany({
    where: user.role === 'MASTER' ? {} : {
      OR: [
        ...(user.organizationId ? [{ id: user.organizationId }] : []),
        { memberships: { some: { userId: user.id } } },
      ],
    },
    select: {
      id: true,
      name: true,
      type: true,
      legalName: true,
        active: true,
      verificationStatus: true,
      memberships: { where: { userId: user.id }, select: { id: true, role: true, status: true } },
    },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json(orgs);
}

async function POSTHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  const limit = checkRateLimit(req, 'organization-onboarding', 3, 24 * 60 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Muitas solicitações. Tente novamente amanhã.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
  try {
    const body = await req.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const legalName = typeof body.legalName === 'string' ? body.legalName.trim() : '';
    const cnpj = typeof body.cnpj === 'string' ? identity.normalizeCnpj(body.cnpj) : null;
    const type = typeof body.type === 'string' ? body.type : '';
    if (name.length < 2 || name.length > 160 || legalName.length < 2 || legalName.length > 200 || !cnpj || !['AGENCY', 'DEVELOPER', 'BUILDER'].includes(type)) {
      return NextResponse.json({ error: 'Informe nome fantasia, razão social, CNPJ válido e categoria da empresa.' }, { status: 400 });
    }
    const person = await prisma.user.findUnique({ where: { id: user.id }, select: { identityStatus: true, emailVerifiedAt: true, phoneVerifiedAt: true, cpfHash: true } });
    // Masters may curate a company record from official project documents.
    // It still starts PENDING and cannot own a publishable project until reviewed.
    if (user.role !== 'MASTER' && (!person?.cpfHash || (person.identityStatus === 'PENDING' && (!person.emailVerifiedAt || !person.phoneVerifiedAt)))) {
      return NextResponse.json({ error: 'Confirme sua identidade pessoal antes de cadastrar uma empresa.' }, { status: 403 });
    }
    const cnpjHash = identity.hashIdentity(`cnpj:${cnpj}`);
    const organization = await prisma.organization.create({
      data: {
        name,
        legalName,
        type,
        cnpjHash,
        cnpjEncrypted: identity.encryptIdentity(cnpj),
        verificationStatus: 'PENDING',
        active: false,
        memberships: { create: { userId: user.id, role: 'OWNER', status: 'PENDING' } },
      },
      select: { id: true, name: true, type: true, verificationStatus: true },
    });
    return NextResponse.json({ organization, message: 'Solicitação enviada para validação cadastral.' }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'Não foi possível cadastrar a empresa com esses dados. Verifique o CNPJ ou os vínculos existentes.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Não foi possível enviar o cadastro da empresa agora.' }, { status: 500 });
  }
}

export const GET = withUserAuth(GETHandler);
export const POST = withUserAuth(POSTHandler);
