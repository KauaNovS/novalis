import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import buildSafety from '../scripts/validate-build-safety.cjs';

const rootPackage = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const backendPackage = JSON.parse(await readFile(new URL('../backend/package.json', import.meta.url), 'utf8'));
const dockerfile = await readFile(new URL('../backend/Dockerfile', import.meta.url), 'utf8');
const deployWorkflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
const ciWorkflow = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
const normalizeScript = await readFile(new URL('../scripts/normalizar_unit_numbers.js', import.meta.url), 'utf8');
const seedScript = await readFile(new URL('../prisma/seed.js', import.meta.url), 'utf8');

const databaseSideEffect = /prisma\s+(?:db\s+push|db\s+seed|migrate\s+(?:dev|deploy|reset))|(?:^|[\s&|])(?:node\s+)?prisma\/seed\.js(?:\s|$)/i;

test('application build scripts exclude schema changes and data seeds', () => {
  assert.equal(rootPackage.scripts.build, 'prisma generate && next build');
  assert.equal(backendPackage.scripts.build, 'tsc');
  assert.equal(rootPackage.scripts.prebuild, undefined);
  assert.equal(rootPackage.scripts.postbuild, undefined);
  assert.equal(databaseSideEffect.test(rootPackage.scripts.build), false);
  assert.equal(databaseSideEffect.test(backendPackage.scripts.build), false);
  assert.equal(databaseSideEffect.test(rootPackage.scripts.postinstall), false);
  assert.equal(databaseSideEffect.test(backendPackage.scripts.postinstall), false);
  assert.match(backendPackage.scripts['db:migrate'], /--skip-seed/);
  assert.deepEqual(buildSafety.validateBuildSafety(), []);
});

test('Docker build and runtime commands do not apply migrations or seeds', () => {
  const executableLines = dockerfile.split(/\r?\n/).filter((line) => /^\s*(?:RUN|CMD|ENTRYPOINT)\s/i.test(line));
  assert.ok(executableLines.length > 0);
  assert.equal(executableLines.some((line) => databaseSideEffect.test(line)), false);
});

test('CI invokes the reviewed build scripts without adding database mutations', () => {
  assert.match(ciWorkflow, /run:\s*npm run build/);
  assert.equal(databaseSideEffect.test(ciWorkflow), false);
  const webJob = ciWorkflow.split('  web:')[1]?.split('\n  #')[0] ?? '';
  assert.ok(webJob.includes('npm run build'));
  assert.equal(/services:\s*[\s\S]*?postgres:/i.test(webJob), false);
});

test('Vercel Production deploy is manual, pinned, and does not expose token in CLI arguments', () => {
  assert.match(deployWorkflow, /workflow_dispatch:/);
  assert.doesNotMatch(deployWorkflow, /^\s+push:/m);
  assert.match(deployWorkflow, /approve_production:/);
  assert.match(deployWorkflow, /github\.ref == 'refs\/heads\/main'/);
  assert.match(deployWorkflow, /VERCEL_CLI_VERSION:\s*68\.6\.0/);
  assert.match(deployWorkflow, /actions\/checkout@11bd71901bbe5b1630ceea73d27597364c9af683/);
  assert.doesNotMatch(deployWorkflow, /--token(?:=|\s)/);
  assert.match(deployWorkflow, /VERCEL_TOKEN:\s*\$\{\{\s*secrets\.VERCEL_TOKEN\s*\}\}/);
  assert.match(deployWorkflow, /node scripts\/validate-build-safety\.cjs/);
});

test('unit number normalization defaults to read-only and requires two explicit write guards', () => {
  assert.match(normalizeScript, /const dryRun = !applyChanges/);
  assert.match(normalizeScript, /NOVALIS_DATABASE_ENVIRONMENT !== 'development'/);
  assert.match(normalizeScript, /NOVALIS_ALLOW_DATA_MUTATION !== 'true'/);
  assert.match(normalizeScript, /--apply/);
});

test('demo seed is guarded for Development and does not print raw database errors', () => {
  assert.match(seedScript, /NOVALIS_DATABASE_ENVIRONMENT !== 'development'/);
  assert.match(seedScript, /assertDatabaseEnvironment\(process\.env\)/);
  assert.doesNotMatch(seedScript, /console\.error\([^\n]*,\s*e\s*\)/);
});
