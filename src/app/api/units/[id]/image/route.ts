import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canWriteUnit } from '@/lib/api-auth';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

async function POSTHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!(await canWriteUnit(req, id))) return NextResponse.json({ error: 'Sem permissão para esta unidade' }, { status: 403 });

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Arquivo é obrigatório' }, { status: 400 });
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) return NextResponse.json({ error: 'Envie JPG, PNG ou WebP de até 10 MB' }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uniqueName = `${Date.now()}-${originalName}`;

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, uniqueName), buffer);

    const imageUrl = `/uploads/${uniqueName}`;

    const unit = await prisma.unit.update({
      where: { id },
      data: { imageUrl },
    });

    return NextResponse.json(unit);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao enviar imagem' },
      { status: 500 }
    );
  }
}

export const POST = withUserAuth(POSTHandler);
