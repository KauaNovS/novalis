const ALLOWED_ENVIRONMENTS = new Set(['development', 'preview', 'production']);

function canonicalHost(host) {
  return host.trim().toLowerCase().replace('-pooler.', '.');
}

function assertDatabaseEnvironment(env = process.env) {
  const databaseUrl = env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error('DATABASE_URL must be configured explicitly for this environment.');
  }

  let databaseHost;
  try {
    const parsed = new URL(databaseUrl);
    if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
      throw new Error('Unsupported database protocol.');
    }
    databaseHost = canonicalHost(parsed.hostname);
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
  }

  const environment = env.NOVALIS_DATABASE_ENVIRONMENT?.trim().toLowerCase();
  if (!environment || !ALLOWED_ENVIRONMENTS.has(environment)) {
    throw new Error('NOVALIS_DATABASE_ENVIRONMENT must be development, preview, or production.');
  }

  const vercelEnvironment = env.VERCEL_ENV?.trim().toLowerCase();
  if (env.VERCEL && !vercelEnvironment) {
    throw new Error('VERCEL_ENV must be exposed for database isolation checks on Vercel.');
  }
  if (vercelEnvironment && vercelEnvironment !== environment) {
    throw new Error('NOVALIS_DATABASE_ENVIRONMENT does not match the Vercel deployment environment.');
  }

  const expectedHost = env.NOVALIS_DATABASE_EXPECTED_HOST ? canonicalHost(env.NOVALIS_DATABASE_EXPECTED_HOST) : '';
  const productionHost = env.NOVALIS_PRODUCTION_DATABASE_HOST ? canonicalHost(env.NOVALIS_PRODUCTION_DATABASE_HOST) : '';
  if (!expectedHost || !productionHost) {
    throw new Error('Expected and production database hosts must be configured for isolation checks.');
  }
  if (databaseHost !== expectedHost) {
    throw new Error('DATABASE_URL host does not match the expected host for this environment.');
  }
  if (environment === 'production' ? databaseHost !== productionHost : databaseHost === productionHost) {
    throw new Error('Database host conflicts with the configured environment isolation policy.');
  }
}

module.exports = { assertDatabaseEnvironment };
