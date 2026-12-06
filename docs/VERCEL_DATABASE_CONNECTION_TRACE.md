# NOVALIS — rastreabilidade das conexões Vercel

**Consulta Vercel:** 05/12/2026; listagem de variáveis sem descriptografia.

## Projeto e deployments

- Projeto: `novalis`, ID `prj_Nw2I5Wc8u5UVPBrihqESpIEZtFuV`.
- Production READY em `main`, SHA `b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd`.
- Preview READY em `codex/novalis-incorporadoras-ui`, SHA `79ef70cdbbb94b4fd6529d13145ac75dae067af6`.
- Nenhum custom environment cadastrado.

## Variáveis (metadados somente)

| Chave | Tipo/origem | Escopo Vercel | O que não foi possível comprovar |
|---|---|---|---|
| `DATABASE_URL` | manual, sensitive/secret | Production | Host, database, Project ID e Branch ID |
| `DIRECT_URL` | manual, sensitive/secret | Production | Host, função operacional e relação com o datasource Prisma |
| `NOVALIS_DATABASE_URL` | secret da integração Neon | Preview + Production | Endpoint por ambiente, branch por ambiente, se ambas apontam ao mesmo banco |
| `NOVALIS_*` restantes | secret da integração Neon | Preview + Production | Valores e endpoint; não foram descriptografadas |
| Marcadores `NOVALIS_DATABASE_ENVIRONMENT`, `NOVALIS_DATABASE_EXPECTED_HOST`, `NOVALIS_PRODUCTION_DATABASE_HOST` | não encontrados no inventário project-scoped | — | Shared environment variables podem não estar enumeradas |

A API retornou `decrypted=false` para valores sensíveis; nenhuma descriptografia foi solicitada. Um identificador comum de configuração da integração conecta o grupo de variáveis ao armazenamento Neon, mas não revela o mapa de branches nem faz a variável manual `DATABASE_URL` pertencer à integração.

## Caminho Prisma

Production publicado: `DATABASE_URL` existe no escopo Production; o `schema.prisma` do repositório aponta para `DATABASE_URL`. O hostname efetivo não é visível no inventário.

Preview publicado: as consultas anteriores do repositório confirmam que a revisão remota tinha fallback `DATABASE_URL || NOVALIS_DATABASE_URL`. A variável manual é Production-only; logo o código pode consumir a variável integrada em Preview. Não há evidência para afirmar se o alvo é ou não Production.

Worktree: `src/lib/prisma.ts` atual exige `DATABASE_URL` explícita e valida ambiente/host por marcadores. Esse código ainda não corresponde ao deployment Production e os marcadores não aparecem no inventário project-scoped. Não publicar por tentativa.

## Git Integration e build

O projeto tem deployments Git associados a `KauaNovS/novalis`. O workflow remoto `.github/workflows/deploy.yml` executa deploy em push para `main`; o projeto também mostra deployments originados por Git. A configuração do dashboard para auto-deploy e build command não foi exposta pelos endpoints consultados. A existência do workflow não prova se há ou não um segundo deploy automático via Git Integration.

Owner deve confirmar Build Command, Root Directory, Git Production Branch, deployments automáticos e shared variables no dashboard Vercel, sem copiar segredos.
