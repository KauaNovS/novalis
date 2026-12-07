import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { canWriteProject } from '@/lib/api-auth';
import { userHasProjectPermission } from '@/lib/organization-access';
import { get } from '@vercel/blob';

export const runtime = 'nodejs';

const PUBLIC_TOWN_MATERIALS = new Set([
  '/town-residences/book/town-residences-book.pdf',
  '/town-residences/materials/memorial-padrao-residencial-r03.pdf',
  '/town-residences/materials/memorial-kit-automacao-r01.pdf',
  '/town-residences/materials/memorial-kit-conforto-r01.pdf',
  '/town-residences/materials/memorial-kit-gourmet-r01.pdf',
  '/town-residences/materials/memorial-kit-grill-r01.pdf',
]);

async function GETHandler(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  const { id } = await params;
  const document = await prisma.document.findFirst({ where: { id, status: { not: 'ARCHIVED' } }, select: { id: true, name: true, mimeType: true, path: true, projectId: true } });
  if (!document) return NextResponse.json({ error: 'Documento não encontrado.' }, { status: 404 });
  const allowed = user.role === 'MASTER' || (document.projectId ? await userHasProjectPermission(user.id, document.projectId, 'documents.read') : false);
  if (!allowed) return NextResponse.json({ error: 'Acesso não autorizado.' }, { status: 403 });
  if (document.path && PUBLIC_TOWN_MATERIALS.has(document.path)) return NextResponse.redirect(new URL(document.path, req.url));
  if (!document.path || document.path.startsWith('/') || /^https?:\/\//i.test(document.path)) return NextResponse.json({ error: 'Este documento legado ainda não está em armazenamento privado.' }, { status: 410 });
  const blob = await get(document.path, { access: 'private', useCache: false });
  if (!blob || blob.statusCode !== 200) return NextResponse.json({ error: 'Arquivo não encontrado no armazenamento.' }, { status: 404 });
  const filename = document.name.replace(/[\r\n"\\]/g, '_').slice(0, 180) || 'documento';
  return new Response(blob.stream, { headers: {
    'Content-Type': document.mimeType || 'application/octet-stream',
    'Content-Disposition': `attachment; filename="${filename.replace(/[^\x20-\x7E]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
    'Cache-Control': 'private, no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
    'Content-Length': String(blob.blob.size),
  } });
}

async function DELETEHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      return NextResponse.json({ error: 'Documento não encontrado' }, { status: 404 });
    }
    const user = await getUserFromRequest(req);
    const allowed = document.projectId ? await canWriteProject(req, document.projectId) : user?.role === 'MASTER';
    if (!allowed) return NextResponse.json({ error: 'Sem permissão para este material' }, { status: 403 });
    await prisma.document.update({ where: { id }, data: { status: 'ARCHIVED' } });
    return NextResponse.json({ success: true, archived: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao excluir documento' },
      { status: 500 }
    );
  }
}

export const GET = withUserAuth(GETHandler);
export const DELETE = withUserAuth(DELETEHandler);
