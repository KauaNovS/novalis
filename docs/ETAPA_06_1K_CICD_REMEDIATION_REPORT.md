# NOVALIS — Etapa 06.1-K: remediação de CI/CD

**Data:** 05/12/2026. **Modo:** implementação local, auditoria e validação; sem commit, push, deploy ou conexão com banco.

## Resumo executivo

O risco mais grave está confirmado: o `package.json` remoto de `main` executa `prisma db push --accept-data-loss` e `prisma/seed.js` durante o build. No worktree local, o script `build` já foi corrigido para `prisma generate && next build`; essa correção ainda não está publicada. Como a Etapa 06.1-K proíbe push e deploy, o Production segue exposto ao comportamento da revisão remota até uma futura publicação controlada.

Nesta etapa foram acrescentados testes que protegem o build e Docker contra regressão, o deploy GitHub Actions passou a ser manual e limitado à branch `main`, o token Vercel saiu dos argumentos do processo e scripts de normalização de unidades agora são somente leitura por padrão. Também foram sanitizados erros internos das rotas e importadores do backend.

## Evidências e alterações

| Área | Evidência / alteração |
|---|---|
| Build web local | `package.json`: `prisma generate && next build`; sem migration, `db push` ou seed |
| Build backend | `backend/package.json`: `tsc`; Dockerfile não executa migration nem seed |
| Build Production remoto | GitHub `main` consultada na auditoria: build contém `db push --accept-data-loss` e seed; risco crítico ainda não removido do deployment ativo |
| Deploy Vercel via GitHub Actions | `.github/workflows/deploy.yml`: `workflow_dispatch`, confirmação manual, somente `main`, environment `production`, permissão `contents: read`, checkout fixado e CLI Vercel `68.6.0` fixada |
| Token do deploy | Disponível ao processo via ambiente protegido do step; removido de argumentos CLI |
| Testes estáticos de build | `scripts/validate-build-safety.cjs` verifica o grafo de scripts web/backend, hooks de instalação/build e comandos executáveis do Docker; CI e deploy rodam o verificador |
| Normalização de unidades | `scripts/normalizar_unit_numbers.js`: exige Development; padrão dry-run; escrita pede `--apply` e `NOVALIS_ALLOW_DATA_MUTATION=true` |
| Erros internos backend | API e importadores não retornam nem persistem mensagens de exceções internas; log retém apenas operação e tipo normalizado |

## Pipeline resultante

1. **Build de aplicação:** geração dos clientes e compilação; sem mudança de schema ou dados.
2. **Migration:** continua sem pipeline de aplicação. `db:migrate` local usa `migrate dev --skip-seed` sob guard Development. Não habilitar `migrate deploy` até esclarecer baseline e estado aplicado.
3. **Seed:** continua independente, somente Development; não pode integrar build ou deploy.
4. **Deploy:** acionamento manual pelo workflow; a seleção precisa ser `main` e requer confirmação explícita. O environment `production` pode aplicar aprovação humana quando essa proteção estiver configurada no GitHub.

O workflow local não altera a configuração de Git Integration do Vercel. Um push futuro em `main` ainda pode disparar um deploy automático pela integração Git do Vercel; esse comportamento precisa ser verificado no painel antes de publicar.

## Limites

- A branch remota `main`, o Production ativo e as configurações externas não foram alterados.
- O workflow exige que as credenciais já estejam configuradas no environment `production`; essa configuração externa não foi verificada ou modificada.
- O guard da aplicação verifica hostname e marcadores, mas não prova por si só o Project ID e Branch ID Neon.
- A imagem GHCR não identifica o serviço externo que a executa.

## Verificação

`npm run test:unit`: 21/21 aprovados; backend Vitest: 18/18 em seis arquivos; typecheck/build/lint backend: aprovados; `prisma validate` com URL sintética, execução de `scripts/validate-build-safety.cjs` e `git diff --check`: aprovados. O build Next não foi repetido porque a aplicação web não mudou nesta etapa; o resultado anterior está registrado na Etapa 06.1-J.

## Referências

- [Auditoria de build Production](PRODUCTION_BUILD_SAFETY_AUDIT.md)
- [Estratégia de migrations](DATABASE_MIGRATION_STRATEGY.md)
- [Rastreabilidade do backend](BACKEND_RUNTIME_TRACEABILITY.md)
- [Isolamento dos ambientes](ENVIRONMENT_ISOLATION_VALIDATION.md)
- [Revisão de segurança](ETAPA_06_1K_SECURITY_REVIEW.md)
- [Prisma — desenvolvimento e produção](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production)
- [GitHub Actions — uso seguro](https://docs.github.com/en/actions/reference/security/secure-use)
- [CLI Vercel — npm package](https://www.npmjs.com/package/vercel)
