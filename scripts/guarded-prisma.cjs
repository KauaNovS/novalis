const { spawnSync } = require('node:child_process');
const { assertDatabaseEnvironment } = require('../src/lib/database-environment.cjs');

const args = process.argv.slice(2);
const isSchemaMutation = (args[0] === 'db' && args[1] === 'push')
  || (args[0] === 'migrate' && args[1] === 'dev');

if (!isSchemaMutation) {
  console.error('Only guarded development schema commands are supported.');
  process.exit(2);
}

try {
  assertDatabaseEnvironment(process.env);
  if (process.env.NOVALIS_DATABASE_ENVIRONMENT !== 'development') {
    throw new Error('Schema development commands are allowed only for the development database.');
  }
  if (process.env.NOVALIS_ALLOW_SCHEMA_CHANGES !== 'true') {
    throw new Error('Set NOVALIS_ALLOW_SCHEMA_CHANGES=true for this one explicit local schema change.');
  }
} catch (error) {
  console.error(error.message);
  process.exit(2);
}

const prismaCli = require.resolve('prisma/build/index.js');
const result = spawnSync(process.execPath, [prismaCli, ...args], { stdio: 'inherit', env: process.env });
if (result.error) {
  console.error('Could not start the Prisma CLI.');
  process.exit(1);
}
process.exit(result.status ?? 1);
