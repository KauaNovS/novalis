import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { assertDatabaseEnvironment } = require('../src/lib/database-environment.cjs');

function config(overrides = {}) {
  return {
    DATABASE_URL: 'postgresql://user:pass@dev.db.example.test:5432/novalis',
    NOVALIS_DATABASE_ENVIRONMENT: 'development',
    NOVALIS_DATABASE_EXPECTED_HOST: 'dev.db.example.test',
    NOVALIS_PRODUCTION_DATABASE_HOST: 'prod.db.example.test',
    ...overrides,
  };
}

test('requires an explicit DATABASE_URL and ignores integration fallback variables', () => {
  assert.throws(() => assertDatabaseEnvironment(config({ DATABASE_URL: '', NOVALIS_DATABASE_URL: 'postgresql://prod' })), /DATABASE_URL/);
});

test('requires a known environment and matches Vercel deployment environment', () => {
  assert.throws(() => assertDatabaseEnvironment(config({ NOVALIS_DATABASE_ENVIRONMENT: 'staging' })), /must be development/);
  assert.throws(() => assertDatabaseEnvironment(config({ VERCEL_ENV: 'production' })), /does not match/);
  assert.throws(() => assertDatabaseEnvironment(config({ VERCEL: '1' })), /VERCEL_ENV must be exposed/);
});

test('rejects a host that does not match the configured non-secret identity', () => {
  assert.throws(() => assertDatabaseEnvironment(config({ NOVALIS_DATABASE_EXPECTED_HOST: 'other.db.example.test' })), /expected host/);
});

test('rejects a non-production environment pointed at the production host', () => {
  assert.throws(() => assertDatabaseEnvironment(config({
    DATABASE_URL: 'postgresql://user:pass@prod.db.example.test:5432/novalis',
    NOVALIS_DATABASE_EXPECTED_HOST: 'prod.db.example.test',
  })), /isolation policy/);
});

test('accepts a correctly identified development database', () => {
  assert.doesNotThrow(() => assertDatabaseEnvironment(config()));
});

test('accepts preview only when its host differs from production and matches Vercel', () => {
  assert.doesNotThrow(() => assertDatabaseEnvironment(config({
    NOVALIS_DATABASE_ENVIRONMENT: 'preview',
    VERCEL_ENV: 'preview',
  })));
});

test('accepts production only when its host matches the production identity', () => {
  assert.doesNotThrow(() => assertDatabaseEnvironment(config({
    DATABASE_URL: 'postgresql://user:pass@prod.db.example.test:5432/novalis',
    NOVALIS_DATABASE_ENVIRONMENT: 'production',
    NOVALIS_DATABASE_EXPECTED_HOST: 'prod.db.example.test',
    VERCEL_ENV: 'production',
  })));
});

test('accepts Neon pooled runtime host when identity marker uses its direct endpoint host', () => {
  assert.doesNotThrow(() => assertDatabaseEnvironment(config({
    DATABASE_URL: 'postgresql://user:pass@ep-ancient-math-awdxrgpn-pooler.c-12.us-east-1.aws.neon.tech:5432/neondb',
    NOVALIS_DATABASE_ENVIRONMENT: 'production',
    NOVALIS_DATABASE_EXPECTED_HOST: 'ep-ancient-math-awdxrgpn.c-12.us-east-1.aws.neon.tech',
    NOVALIS_PRODUCTION_DATABASE_HOST: 'ep-ancient-math-awdxrgpn.c-12.us-east-1.aws.neon.tech',
    VERCEL_ENV: 'production',
  })));
});

test('still rejects a different Neon endpoint after canonicalizing pooler aliases', () => {
  assert.throws(() => assertDatabaseEnvironment(config({
    DATABASE_URL: 'postgresql://user:pass@ep-different-endpoint-pooler.c-12.us-east-1.aws.neon.tech:5432/neondb',
    NOVALIS_DATABASE_ENVIRONMENT: 'production',
    NOVALIS_DATABASE_EXPECTED_HOST: 'ep-ancient-math-awdxrgpn.c-12.us-east-1.aws.neon.tech',
    NOVALIS_PRODUCTION_DATABASE_HOST: 'ep-ancient-math-awdxrgpn.c-12.us-east-1.aws.neon.tech',
    VERCEL_ENV: 'production',
  })), /expected host/);
});
