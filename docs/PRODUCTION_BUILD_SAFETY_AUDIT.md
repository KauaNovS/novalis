# Auditoria de segurança do build Production

**Data:** 05/12/2026. **Escopo:** build web, backend, Docker, CI e deploy; sem acessar banco.

## Achado crítico confirmado

O `package.json` remoto de `KauaNovS/novalis`, branch `main`, foi verificado por leitura do GitHub: o script de build chama, em sequência, `prisma generate`, `prisma db push --accept-data-loss --skip-generate`, `node prisma/seed.js` e `next build`. Como o Vercel executa o build configurado no projeto, um build de Production pode tentar alterar schema e dados. Não foi executado nem publicado nesta etapa.

## Worktree local

- `package.json`: `build` executa somente `prisma generate && next build`.
- `postinstall`: `prisma generate` (gera cliente; não conecta ou aplica schema).
- `.github/workflows/ci.yml`: build web chama o script `npm run build` e usa uma URL localhost sintética; não há serviço Postgres no job web.
- `backend/package.json`: build é `tsc`; postinstall gera o cliente Prisma.
- `backend/Dockerfile`: compila a API e inicia `node dist/index.js`; não executa migrações ou seeds. O estágio de runtime usa `npm ci --ignore-scripts`.
- O job Docker publica no GHCR somente em push para `main`; GHCR é registry e não prova hosting ativo.
- `prisma.seed` aponta ao seed de demonstração, mas a execução permanece explícita e o arquivo tem guard `development`.

## Correções desta etapa

- `scripts/validate-build-safety.cjs` percorre scripts npm chamados de forma indireta, hooks de instalação/build e instruções executáveis do Docker; o verificador roda no CI e antes do deploy.
- O workflow Vercel não dispara por push; requer acionamento manual, confirmação, branch `main` e passa por um preflight que rejeita script de build destrutivo.
- A normalização de `Unit` passou a dry-run por padrão, só opera em Development e requer dois marcadores explícitos para gravar.

## Risco residual

A correção está no worktree local. O build remoto e o deployment Production continuam executando o artefato anterior até uma publicação futura. O Git Integration Vercel pode ter automação própria de deploy independentemente de `.github/workflows/deploy.yml`. Antes de qualquer publicação, comparar o comando Build do dashboard Vercel com o script revisado e confirmar se há sobrescrita customizada.

## Validação

Os testes estáticos passaram com 21/21 testes unitários web. Backend passou com 18/18 testes em seis arquivos, typecheck, build e lint. `prisma validate` passou com URL sintética, sem conexão. O build Next local anterior passou via Webpack com URL sintética e não comprova runtime nem Vercel.
