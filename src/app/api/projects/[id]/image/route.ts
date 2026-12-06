import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canWriteProject } from '@/lib/api-auth';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

async function POSTHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!(await canWriteProject(req, id))) return NextResponse.json({ error: 'Sem permissão para este empreendimento' }, { status: 403 });
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Imagem é obrigatória' }, { status: 400 });
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) return NextResponse.json({ error: 'Envie JPG, PNG ou WebP de até 10 MB' }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const uniqueName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, uniqueName), buffer);

    const imageUrl = `/uploads/${uniqueName}`;
    const project = await prisma.project.update({
      where: { id },
      data: { imageUrl },
    });

    return NextResponse.json(project);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao fazer upload da imagem' }, { status: 500 });
  }
}

export const POST = withUserAuth(POSTHandler);
