import { NextRequest, NextResponse } from 'next/server';
import { createHash, randomUUID } from 'crypto';
import { get, put } from '@vercel/blob';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { canReadUnit } from '@/lib/api-auth';
import { userHasProjectPermission } from '@/lib/organization-access';

export const runtime = 'nodejs';
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  const { id } = await params;
  if (!(await canReadUnit(req, id))) return NextResponse.json({ error: 'Imagem não encontrada.' }, { status: 404 });
  const unit = await prisma.unit.findUnique({ where: { id }, select: { imageUrl: true } });
  if (!unit?.imageUrl) return NextResponse.json({ error: 'Imagem não encontrada.' }, { status: 404 });
  if (unit.imageUrl.startsWith('/') || /^https?:\/\//i.test(unit.imageUrl)) return NextResponse.json({ error: 'Imagem legada indisponível no armazenamento privado.' }, { status: 410 });
  const blob = await get(unit.imageUrl, { access: 'private', useCache: false });
  if (!blob || blob.statusCode !== 200 || !IMAGE_TYPES.has(blob.blob.contentType)) return NextResponse.json({ error: 'Imagem não encontrada.' }, { status: 404 });
  return new Response(blob.stream, { headers: { 'Content-Type': blob.blob.contentType, 'Content-Length': String(blob.blob.size), 'Content-Disposition': 'inline', 'Cache-Control': 'private, no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' } });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  try {
    const { id } = await params;
    const unit = await prisma.unit.findUnique({ where: { id }, select: { id: true, projectId: true } });
    if (!unit) return NextResponse.json({ error: 'Unidade não encontrada.' }, { status: 404 });
    if (user.role !== 'MASTER' && !(await userHasProjectPermission(user.id, unit.projectId, 'documents.upload'))) return NextResponse.json({ error: 'Sem permissão para alterar imagens deste empreendimento.' }, { status: 403 });
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) return NextResponse.json({ error: 'Arquivo de imagem obrigatório.' }, { status: 400 });
    if (!IMAGE_TYPES.has(file.type) || file.size <= 0 || file.size > 10 * 1024 * 1024) return NextResponse.json({ error: 'Envie JPG, PNG ou WebP de até 10 MB.' }, { status: 400 });
    const bytes = Buffer.from(await file.arrayBuffer());
    const checksum = createHash('sha256').update(bytes).digest('hex');
    const pathname = `projects/${unit.projectId}/units/${unit.id}/${randomUUID()}`;
    const blob = await put(pathname, new Blob([bytes], { type: file.type }), { access: 'private', addRandomSuffix: false, contentType: file.type, allowOverwrite: false });
    await prisma.unit.update({ where: { id }, data: { imageUrl: blob.pathname } });
    return NextResponse.json({ success: true, imageUrl: `/api/units/${id}/image`, checksum });
  } catch {
    return NextResponse.json({ error: 'Não foi possível armazenar a imagem em ambiente privado.' }, { status: 503 });
  }
}
