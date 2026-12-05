import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getUserFromRequest } from '@/lib/auth';
import { canReadProject, canReadUnit } from '@/lib/api-auth';
import { prisma } from '@/lib/prisma';

const publicImageTypes: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

async function GETHandler(
  req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return new NextResponse(null, { status: 404 });

  const { filename } = await params;
  if (!/^[a-zA-Z0-9._-]{1,200}$/.test(filename) || filename === '.' || filename === '..') {
    return new NextResponse(null, { status: 404 });
  }

  const assetPath = `/uploads/${filename}`;
  let contentType = publicImageTypes[path.extname(filename).toLowerCase()];
  let allowed = false;

  const documents = await prisma.document.findMany({
    where: { path: assetPath, status: { not: 'ARCHIVED' } },
    select: { projectId: true, mimeType: true },
    take: 10,
  });

  if (documents.length) {
    for (const document of documents) {
      const canRead = document.projectId
        ? await canReadProject(req, document.projectId)
        : user.role === 'MASTER';
      if (canRead) {
        allowed = true;
        contentType = document.mimeType || contentType;
        break;
      }
    }
  } else {
    const [projectImage, projectCover, unitImage, developerLogo, builderLogo] = await Promise.all([
      prisma.projectImage.findFirst({
        where: { url: assetPath },
        select: { projectId: true, project: { select: { status: true } } },
      }),
      prisma.project.findFirst({ where: { imageUrl: assetPath }, select: { id: true, status: true } }),
      prisma.unit.findFirst({
        where: { OR: [{ imageUrl: assetPath }, { floorplanUrl: assetPath }], status: { not: 'ARCHIVED' } },
        select: { id: true },
      }),
      prisma.developer.findFirst({ where: { logo: assetPath, active: true }, select: { id: true } }),
      prisma.builder.findFirst({ where: { logo: assetPath, active: true }, select: { id: true } }),
    ]);

    if (projectImage) {
      allowed = projectImage.project.status === 'ACTIVE'
        || await canReadProject(req, projectImage.projectId);
    }
    if (!allowed && projectCover) {
      allowed = projectCover.status === 'ACTIVE' || await canReadProject(req, projectCover.id);
    }
    if (!allowed && unitImage) allowed = await canReadUnit(req, unitImage.id);
    if (!allowed && (developerLogo || builderLogo)) allowed = true;
  }

  if (!allowed) return new NextResponse(null, { status: 404 });

  const filePath = path.join(process.cwd(), 'public', 'uploads', filename);
  try {
    const bytes = await readFile(filePath);
    const isSafeInlineType = contentType === 'application/pdf' || Boolean(contentType && contentType.startsWith('image/'));
    return new NextResponse(bytes, {
      headers: {
        'Content-Type': contentType || 'application/octet-stream',
        'Content-Disposition': `${isSafeInlineType ? 'inline' : 'attachment'}; filename="${filename}"`,
        'Cache-Control': 'private, no-store, max-age=0',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': 'sandbox',
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}

export const GET = GETHandler;
