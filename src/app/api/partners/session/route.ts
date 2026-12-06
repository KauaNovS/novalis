import { withPartnerAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { getPartnerFromRequest } from '@/lib/auth';

async function GETHandler(req: NextRequest) {
  const partner = await getPartnerFromRequest(req);
  if (!partner) return NextResponse.json({ error: 'Empresa não autenticada' }, { status: 401 });
  return NextResponse.json(partner);
}

export const GET = withPartnerAuth(GETHandler);
