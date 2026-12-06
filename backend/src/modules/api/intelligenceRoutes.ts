import { Router, type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import { isMasterRole } from './authorization.js';
import { logInternalError, SAFE_INTERNAL_ERROR_MESSAGE } from '../../config/safeErrors.js';
import { PrismaClient } from '../../../generated/client/index.js';
import { parsearTabelao } from '../parser/tabelaoParser.js';
import { extrairTextoPdf } from '../intelligence/pdfExtractor.js';
import { classificarDocumento } from '../intelligence/documentClassifier.js';
import { executarOcr } from '../intelligence/ocrEngine.js';
import { normalizarImagem } from '../intelligence/imageProcessor.js';
import { importarTabelao } from '../importacao/tabelaoImporter.js';
import { importBookPlantas } from '../importacao/bookImporter.js';
import { importUnidades, reprocessarMatchingPlantas } from '../importacao/unidadesImporter.js';

const router = Router();
const uploadDir = path.resolve(process.cwd(), 'public/uploads/intelligence');
const upload = multer({ dest: uploadDir, limits: { fileSize: 25 * 1024 * 1024, files: 1 } });
const db = new PrismaClient();

async function requireMasterUser(req: Request, res: Response, next: NextFunction) {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret.length < 32 || /your[-_ ]?super|change[-_ ]?in[-_ ]?production/.test(secret.toLowerCase())) return res.status(503).json({ error: 'Autenticação indisponível' });
  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return res.status(401).json({ error: 'Não autenticado' });
  try {
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (typeof decoded === 'string' || typeof decoded.userId !== 'string') return res.status(401).json({ error: 'Não autenticado' });
    const user = await db.user.findFirst({ where: { id: decoded.userId, active: true }, select: { id: true, role: true } });
    if (!user) return res.status(401).json({ error: 'Não autenticado' });
    if (!isMasterRole(user.role)) return res.status(403).json({ error: 'Sem permissão' });
    res.locals.userId = user.id;
    return next();
  } catch {
    return res.status(401).json({ error: 'Não autenticado' });
  }
}
router.use(requireMasterUser);

router.post('/import/tabelao/intelligence', upload.single('arquivo'), async (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ error: 'arquivo é obrigatório' });
  let importacaoId: string | undefined;
  try {
    const ext = path.extname(req.file.originalname).toLowerCase();
    if (ext === '.pdf') {
      const pdf = await extrairTextoPdf(req.file.path);
      return res.status(202).json({
        status: 'EXTRACAO_PDF_DISPONIVEL',
        tipo_documento: classificarDocumento(req.file.originalname, pdf.texto),
        paginas: pdf.paginas,
        mensagem: 'PDF identificado. Para PDF escaneado, renderize as páginas antes do OCR/Vision. Nenhum dado é inferido sem evidência.',
      });
    }

    const parse = await parsearTabelao(req.file.path);
    const importacao = await db.importacao.create({
      data: {
        nomeArquivo: req.file.originalname,
        tipo: 'TABELAO',
        mimeType: req.file.mimetype,
        status: 'PROCESSANDO',
        totalProcessado: parse.linhas.length,
      },
    });
    importacaoId = importacao.id;

    const resultado = await importarTabelao(db, {
      linhas: parse.linhas,
      arquivo: req.file.originalname,
      tipoDocumento: 'TABELAO',
      importacaoId,
    });

    await db.importacao.update({
      where: { id: importacaoId },
      data: {
        status: resultado.erros.length ? 'CONCLUIDO_COM_ERROS' : 'CONCLUIDO',
        totalProcessado: parse.linhas.length,
        totalErros: resultado.erros.length,
        resultado: JSON.stringify(resultado),
      },
    });

    return res.status(201).json({ documento: { nome: req.file.originalname, tipo: classificarDocumento(req.file.originalname) }, parse, importacao: resultado, importacaoId });
  } catch (error) {
    logInternalError('import.tabelao', error);
    if (importacaoId) await db.importacao.update({ where: { id: importacaoId }, data: { status: 'ERRO', erro: SAFE_INTERNAL_ERROR_MESSAGE } }).catch(() => undefined);
    return res.status(500).json({ error: SAFE_INTERNAL_ERROR_MESSAGE });
  } finally {
    await fs.unlink(req.file.path).catch(() => undefined);
  }
});


router.post('/import/book', async (req: Request, res: Response) => {
  try {
    const { projectId, plantas, imagens } = req.body ?? {};
    if (!projectId || !Array.isArray(plantas)) return res.status(400).json({ error: 'projectId e plantas são obrigatórios' });
    const resultado = await importBookPlantas(db, { projectId, plantas, imagens: Array.isArray(imagens) ? imagens : [] });
    return res.status(201).json(resultado);
  } catch (error) {
    logInternalError('import.book', error);
    return res.status(500).json({ error: SAFE_INTERNAL_ERROR_MESSAGE });
  }
});

router.post('/import/unidades', async (req: Request, res: Response) => {
  try {
    const { projectId, unidades } = req.body ?? {};
    if (!projectId || !Array.isArray(unidades)) return res.status(400).json({ error: 'projectId e unidades são obrigatórios' });
    const resultado = await importUnidades(db, projectId, unidades);
    return res.status(201).json(resultado);
  } catch (error) {
    logInternalError('import.unidades', error);
    return res.status(500).json({ error: SAFE_INTERNAL_ERROR_MESSAGE });
  }
});

router.post('/projects/:projectId/reprocessar-plantas', async (req: Request, res: Response) => {
  try {
    const resultado = await reprocessarMatchingPlantas(db, req.params.projectId);
    return res.json(resultado);
  } catch (error) {
    logInternalError('projects.reprocessar-plantas', error);
    return res.status(500).json({ error: SAFE_INTERNAL_ERROR_MESSAGE });
  }
});

router.post('/intelligence/ocr', upload.single('imagem'), async (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ error: 'imagem é obrigatória' });
  try {
    const normalized = await normalizarImagem(req.file.path, path.join(uploadDir, 'normalized'));
    const ocr = await executarOcr(normalized.caminho);
    return res.json({ imagem: normalized, ocr });
  } finally {
    await fs.unlink(req.file.path).catch(() => undefined);
  }
});

export default router;
