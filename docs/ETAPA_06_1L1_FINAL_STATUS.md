# NOVALIS — Etapa 06.1-L1: status final

**Data de referência:** 05/12/2026. **Resultado:** auditoria concluída dentro dos metadados disponíveis; identidades de banco não liberadas.

## Resumo executivo

O deployment Production mais recente confirmado usa o projeto Vercel `novalis`, branch Git `main`, SHA `b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd`. O inventário da Vercel confirma `DATABASE_URL` e `DIRECT_URL` como secrets Production-only e `NOVALIS_*` como secrets da integração Neon em Preview e Production. Nenhum valor foi descriptografado. Não há hostname/IDs Neon ligados a essas variáveis.

O código local permite rastrear web e backend até variáveis `DATABASE_URL`, mas não até endpoint operacional. O backend ativo continua sem provedor, imagem/digest e banco identificados. A `main` remota contém `db push --accept-data-loss` e seed no build.

## Gates

| Gate | Estado |
|---|---|
| L1-G0 inventário Neon completo | PARCIAL: integração Neon indisponível nesta sessão; candidatos antigos registrados |
| L1-G1 Production identificado | BLOQUEADO |
| L1-G2 Preview identificado | BLOQUEADO |
| L1-G3 Development identificado | BLOQUEADO |
| L1-G4 banco do Backend identificado | BLOQUEADO |
| L1-G5 variáveis Vercel correlacionadas | PARCIAL |
| L1-G6 caminhos Prisma rastreados | APROVADO para código; destinos de runtime continuam desconhecidos |
| L1-G7 isolamento avaliado | BLOQUEADO (não comprovado) |
| L1-G8 evidência independente correlacionada | PARCIAL |
| L1-G9 worktree preservado | APROVADO |

## Recomendações imediatas

1. Não executar SQL, migration, seed ou escrita enquanto host/branch não estiverem comprovados.
2. Manter corrigido localmente o build sem operações de banco; `main` remoto segue em risco até alteração futura autorizada e publicação controlada.
3. Owner responder à lista de [ações administrativas](ETAPA_06_1L1_OWNER_ACTIONS.md).
4. Renovar inventário Neon quando o conector estiver acessível e comparar IDs/hostname fornecidos.
5. Depois de provar ambiente Preview isolado, validar metadados read-only e iniciar L2.

## Artefatos

- [Auditoria principal](ETAPA_06_1L1_INFRASTRUCTURE_IDENTITY_AUDIT.md)
- [Matriz Neon](NEON_ENVIRONMENT_IDENTITY_MATRIX.md)
- [Conexões Vercel](VERCEL_DATABASE_CONNECTION_TRACE.md)
- [Banco do backend](BACKEND_DATABASE_IDENTITY.md)
- [Isolamento](ENVIRONMENT_ISOLATION_AUDIT.md)
- [Ações do Owner](ETAPA_06_1L1_OWNER_ACTIONS.md)

Nenhum serviço externo foi alterado. Não houve conexão de banco, SQL, migration, seed, commit, push ou deploy.
