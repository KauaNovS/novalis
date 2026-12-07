import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { userHasProjectPermission } from '@/lib/organization-access';
import { put } from '@vercel/blob';
import { createHash, randomUUID } from 'crypto';

export const runtime = 'nodejs';
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['pdf', 'xlsx', 'xls', 'csv', 'png', 'jpg', 'jpeg', 'webp']);

async function POSTHandler(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const name = formData.get('name') as string | null;
    const type = formData.get('type') as string | null;
    const category = formData.get('category') as string | null;
    const projectId = formData.get('projectId') as string | null;
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });

    if (!file) {
      return NextResponse.json(
        { error: 'Arquivo é obrigatório' },
        { status: 400 }
      );
    }
    if (!projectId || !(await userHasProjectPermission(user.id, projectId, 'documents.upload'))) return NextResponse.json({ error: 'Informe um empreendimento autorizado para envio de documentos.' }, { status: 403 });
    if (file.size <= 0 || file.size > MAX_FILE_SIZE) return NextResponse.json({ error: 'O arquivo deve ter até 25 MB.' }, { status: 400 });
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXTENSIONS.has(extension)) return NextResponse.json({ error: 'Formato não permitido. Envie PDF, Excel, CSV ou imagem.' }, { status: 415 });
    const allowedCategories = ['BOOK', 'MEMORIAL', 'PRICE_TABLE', 'SALES_MIRROR', 'IMPLANTATION', 'FLOORPLAN', 'LEGAL', 'COMMON_AREA', 'OTHER'];
    const normalizedCategory = category && allowedCategories.includes(category) ? category : 'OTHER';
    const bytes = Buffer.from(await file.arrayBuffer());
    const checksum = createHash('sha256').update(bytes).digest('hex');
    const safeFileName = file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120) || 'document';
    const pathname = `projects/${projectId}/documents/${randomUUID()}-${safeFileName}`;
    const blob = await put(pathname, new Blob([bytes], { type: file.type || 'application/octet-stream' }), {
      access: 'private',
      addRandomSuffix: false,
      contentType: file.type || 'application/octet-stream',
      allowOverwrite: false,
    });

    const document = await prisma.document.create({
      data: {
        name: name || file.name,
        type: type || 'OTHER',
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        path: blob.pathname,
        status: 'UPLOADED',
        uploadedBy: user.id,
        projectId,
        category: normalizedCategory,
        reviewStatus: 'PENDING',
        version: 1,
        checksum,
        data: JSON.stringify({
          extractedName: file.name,
          receivedAt: new Date().toISOString(),
        }),
      },
      select: { id: true, name: true, type: true, mimeType: true, size: true, status: true, category: true, reviewStatus: true, version: true, uploadedBy: true, uploadedAt: true, projectId: true },
    });

    return NextResponse.json(document, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Não foi possível armazenar o documento com segurança. Verifique a configuração do armazenamento privado.' },
      { status: 503 }
    );
  }
}

export const POST = withUserAuth(POSTHandler);
