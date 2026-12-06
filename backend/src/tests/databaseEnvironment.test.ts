import { describe, expect, it } from 'vitest';
import { assertBackendDatabaseEnvironment } from '../config/databaseEnvironment.js';

function config(overrides: Record<string, string | undefined> = {}) {
  return {
    DATABASE_URL: 'postgresql://user:pass@dev.db.example.test:5432/novalis',
    NOVALIS_DATABASE_ENVIRONMENT: 'development',
    NOVALIS_DATABASE_EXPECTED_HOST: 'dev.db.example.test',
    NOVALIS_PRODUCTION_DATABASE_HOST: 'prod.db.example.test',
    ...overrides,
  };
}

describe('backend database environment guard', () => {
  it('requires an explicit database URL instead of the integration fallback', () => {
    expect(() => assertBackendDatabaseEnvironment(config({
      DATABASE_URL: '',
      NOVALIS_DATABASE_URL: 'postgresql://user:pass@prod.db.example.test:5432/novalis',
    }))).toThrow(/DATABASE_URL must be configured explicitly/);
  });

  it('rejects a Preview process configured with the Production host', () => {
    expect(() => assertBackendDatabaseEnvironment(config({
      DATABASE_URL: 'postgresql://user:pass@prod.db.example.test:5432/novalis',
      NOVALIS_DATABASE_ENVIRONMENT: 'preview',
      NOVALIS_DATABASE_EXPECTED_HOST: 'prod.db.example.test',
      VERCEL_ENV: 'preview',
    }))).toThrow(/conflicts with the configured environment isolation policy/);
  });

  it('rejects mismatched deployment environment and host marker', () => {
    expect(() => assertBackendDatabaseEnvironment(config({ VERCEL_ENV: 'production' })))
      .toThrow(/does not match the Vercel deployment environment/);
    expect(() => assertBackendDatabaseEnvironment(config({
      NOVALIS_DATABASE_EXPECTED_HOST: 'other.db.example.test',
    }))).toThrow(/does not match the expected host/);
  });

  it('accepts an explicitly identified non-production host', () => {
    expect(() => assertBackendDatabaseEnvironment(config())).not.toThrow();
    expect(() => assertBackendDatabaseEnvironment(config({
      NOVALIS_DATABASE_ENVIRONMENT: 'preview',
      VERCEL_ENV: 'preview',
    }))).not.toThrow();
  });

  it('accepts Production only when its host matches the Production identity', () => {
    expect(() => assertBackendDatabaseEnvironment(config({
      DATABASE_URL: 'postgresql://user:pass@prod.db.example.test:5432/novalis',
      NOVALIS_DATABASE_ENVIRONMENT: 'production',
      NOVALIS_DATABASE_EXPECTED_HOST: 'prod.db.example.test',
      VERCEL_ENV: 'production',
    }))).not.toThrow();
  });
});
