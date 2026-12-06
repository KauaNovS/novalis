/**
 * Normaliza Unit.unitNumber e preenche Unit.final.
 * Execute ANTES de aplicar a migration que cria a unique composta.
 * Requer que a coluna Unit.final já exista no banco.
 * O padrão é somente leitura. Escritas exigem --apply e NOVALIS_ALLOW_DATA_MUTATION=true.
 *
 * Uso:
 *   node scripts/normalizar_unit_numbers.js --dry-run
 *   NOVALIS_ALLOW_DATA_MUTATION=true node scripts/normalizar_unit_numbers.js --apply
 */
const { assertDatabaseEnvironment } = require('../src/lib/database-environment.cjs');
if (process.env.NOVALIS_DATABASE_ENVIRONMENT !== 'development') {
  throw new Error('A normalização só pode ser executada no ambiente development.');
}
assertDatabaseEnvironment(process.env);

const allowedArgs = new Set(['--dry-run', '--apply']);
const unexpectedArgs = process.argv.slice(2).filter((arg) => !allowedArgs.has(arg));
if (unexpectedArgs.length || (process.argv.includes('--dry-run') && process.argv.includes('--apply'))) {
  throw new Error('Use apenas --dry-run ou --apply.');
}
const applyChanges = process.argv.includes('--apply');
if (applyChanges && process.env.NOVALIS_ALLOW_DATA_MUTATION !== 'true') {
  throw new Error('Para gravar, defina NOVALIS_ALLOW_DATA_MUTATION=true explicitamente.');
}
const dryRun = !applyChanges;
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function novoNumero(floor, final) {
  return `${floor}${String(final).padStart(2, '0')}`;
}

async function main() {
  const units = await prisma.unit.findMany({ orderBy: [{ projectId: 'asc' }, { towerId: 'asc' }, { floor: 'asc' }, { id: 'asc' }] });
  const updates = [];
  const seen = new Map();
  for (const unit of units) {
    let final = unit.final;
    if (final == null) {
      const prefix = String(unit.floor);
      if (!String(unit.unitNumber).startsWith(prefix)) continue;
      const suffix = String(unit.unitNumber).slice(prefix.length);
      final = Number.parseInt(suffix, 10);
      if (!Number.isInteger(final)) continue;
    }
    const unitNumber = novoNumero(unit.floor, final);
    const key = `${unit.projectId}:${unit.towerId}:${unitNumber}`;
    const anterior = seen.get(key);
    if (anterior && anterior !== unit.id) throw new Error(`Colisão após normalização: ${key} entre ${anterior} e ${unit.id}. Pare e revise manualmente.`);
    seen.set(key, unit.id);
    if (unit.unitNumber !== unitNumber || unit.final !== final) updates.push({ id: unit.id, unitNumber, final });
  }
  console.log(`Unidades: ${units.length} | Atualizações: ${updates.length} | dry-run=${dryRun}`);
  for (const item of updates.slice(0, 30)) console.log(`${item.id}: final=${item.final} unitNumber=${item.unitNumber}`);
  if (updates.length > 30) console.log(`... +${updates.length - 30} atualizações`);
  if (!dryRun) {
    for (const item of updates) await prisma.unit.update({ where: { id: item.id }, data: { unitNumber: item.unitNumber, final: item.final } });
  }
}
main().catch((error) => {
  const rawName = error instanceof Error ? error.name : 'Error';
  const errorType = /^[A-Za-z][A-Za-z0-9_]{0,79}$/.test(rawName) ? rawName : 'Error';
  console.error(`Falha na normalização (${errorType}). Revise a configuração e os logs locais sem publicar valores de conexão.`);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
