import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest } from '@/lib/auth';
import { canWriteProject } from '@/lib/api-auth';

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

export const DELETE = withUserAuth(DELETEHandler);
