import { withUserAuth } from '@/lib/api-auth';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canWriteProject } from '@/lib/api-auth';
import { getUserFromRequest } from '@/lib/auth';
import { projectTenantWhere } from '@/lib/tenant-scope.mjs';
import fs from 'fs/promises';
import path from 'path';
// @ts-ignore - pdf-parse não possui declarações de tipo próprias
import pdfParse from 'pdf-parse';

async function POSTHandler(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    const doc = await prisma.document.findFirst({
      where: user.role === 'MASTER'
        ? { id }
        : { id, project: { is: projectTenantWhere(user) } },
    });
    if (!doc) return NextResponse.json({ error: 'Documento não encontrado' }, { status: 404 });
    if (!doc.projectId || !(await canWriteProject(req, doc.projectId))) return NextResponse.json({ error: 'Sem permissão para processar este material' }, { status: 403 });

    // Atualizar status para PROCESSING
    await prisma.document.update({ where: { id }, data: { status: 'PROCESSING' } });

    let extractedText = '';
    const storedFilename = path.basename(doc.path);
    if (!doc.path.startsWith('/uploads/') || storedFilename !== doc.path.slice('/uploads/'.length)) {
      return NextResponse.json({ error: 'Caminho do material inválido' }, { status: 400 });
    }
    const filePath = path.join(process.cwd(), 'public', 'uploads', storedFilename);

    // Se for PDF, tentar extrair texto
    if (doc.mimeType === 'application/pdf') {
      const buffer = await fs.readFile(filePath);
      const data = await pdfParse(buffer);
      extractedText = data.text;
    } else {
      // Outros tipos (imagens) podem ser processados com Tesseract no futuro
      // Por enquanto, retornamos texto vazio.
    }

    // Lógica simples de extração (unidades, preços)
    const extracted = simpleExtract(extractedText);

    // Salvar dados extraídos
    await prisma.document.update({
      where: { id },
      data: {
        status: 'PROCESSED',
        data: JSON.stringify(extracted),
      },
    });

    return NextResponse.json({ success: true, extracted });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao processar' }, { status: 500 });
  }
}

function simpleExtract(text: string) {
  const units: { unitNumber: string; price: number | null }[] = [];
  const priceRegex = /R\$\s*([\d.]+(?:,\d{2})?)/g;
  const unitRegex = /(?:unidade|apto|ap)\s*[:\-]?\s*(\d+)/gi;

  let match;
  while ((match = unitRegex.exec(text)) !== null) {
    units.push({
      unitNumber: match[1],
      price: null,
    });
  }

  // Atribuir preços às unidades encontradas (simplificado)
  const prices: number[] = [];
  while ((match = priceRegex.exec(text)) !== null) {
    prices.push(parseFloat(match[1].replace(/\./g, '').replace(',', '.')));
  }
  units.forEach((u, i) => {
    u.price = prices[i] || null;
  });

  return { units, rawText: text.slice(0, 1000) };
}

export const POST = withUserAuth(POSTHandler);
