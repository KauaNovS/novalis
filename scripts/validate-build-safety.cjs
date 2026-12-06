const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const forbiddenCommand = /\bprisma\s+(?:db\s+(?:push|seed)|migrate\s+(?:dev|deploy|reset))\b|(?:^|[\s;&|])(?:node\s+)?(?:\.\/)?prisma\/seed\.js(?:\s|$)/i;
const forbiddenScriptNames = new Set(['db:push', 'db:seed', 'db:migrate', 'db:migrate:deploy']);

function readPackage(relativePath) {
  const absolutePath = path.join(root, relativePath);
  return { relativePath, data: JSON.parse(fs.readFileSync(absolutePath, 'utf8')) };
}

function inspectScriptGraph(packageInfo, entryPoints) {
  const findings = [];
  const visited = new Set();
  const scripts = packageInfo.data.scripts ?? {};

  function visit(name) {
    if (visited.has(name)) return;
    visited.add(name);
    if (forbiddenScriptNames.has(name)) findings.push(`${packageInfo.relativePath} script ${name}`);

    const script = scripts[name];
    if (typeof script !== 'string') return;
    if (forbiddenCommand.test(script)) findings.push(`${packageInfo.relativePath} script ${name}`);

    for (const match of script.matchAll(/\bnpm\s+run\s+([\w:-]+)/gi)) visit(match[1]);
  }

  for (const entryPoint of entryPoints) {
    visit(`pre${entryPoint}`);
    visit(entryPoint);
    visit(`post${entryPoint}`);
  }

  return findings;
}

function validateBuildSafety() {
  const rootPackage = readPackage('package.json');
  const backendPackage = readPackage('backend/package.json');
  const findings = [
    ...inspectScriptGraph(rootPackage, ['build', 'install']),
    ...inspectScriptGraph(backendPackage, ['build', 'install']),
  ];

  const dockerfile = fs.readFileSync(path.join(root, 'backend/Dockerfile'), 'utf8');
  for (const line of dockerfile.split(/\r?\n/).filter((item) => /^\s*(?:RUN|CMD|ENTRYPOINT)\s/i.test(item))) {
    if (forbiddenCommand.test(line)) findings.push('backend/Dockerfile executable instruction');
  }

  return [...new Set(findings)];
}

if (require.main === module) {
  const findings = validateBuildSafety();
  if (findings.length) {
    console.error(`Unsafe database operation reachable from a build/install path: ${findings.join(', ')}`);
    process.exit(1);
  }
  console.log('Build safety check passed: no Prisma migration, db push, or seed is reachable from build/install scripts.');
}

module.exports = { validateBuildSafety };
