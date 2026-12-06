# NOVALIS — auditoria de conexões Prisma (Etapa 06.1-H)

## Evidências do código

- `prisma/schema.prisma`: PostgreSQL, `url = env("DATABASE_URL")`; sem `directUrl` no schema raiz.
- `src/lib/prisma.ts`: singleton web. No commit Production `b86380a...`, seleciona `DATABASE_URL || NOVALIS_DATABASE_URL` e pode copiar fallback para `process.env.DATABASE_URL`.
- `backend/src/modules/api/intelligenceRoutes.ts`: outro `PrismaClient` criado no escopo do módulo.
- `backend/prisma/schema.prisma` duplica o schema; scripts backend geram cliente usando `../prisma/schema.prisma` com `backendClient`.
- Fallback no código publicado confirmado; destino runtime das URLs não conhecido.
- Worktree local adiciona validação estrita, ainda não publicada e dependente de marcadores.

## Avaliação

| Questão | Resultado |
|---|---|
| Prisma web usa DATABASE_URL como primeira opção? | Confirmado pelo código publicado |
| Fallback publicado existe? | Confirmado |
| Host Production efetivo conhecido? | Não comprovado |
| Backend usa necessariamente a conexão web? | Não comprovado; cliente/processo próprios |
| Pooled/direct configurados corretamente? | Não comprovado; schema raiz sem `directUrl` |
| Preview está isolado? | Não comprovado |

## Recomendações

1. Identificar a origem administrativa do host Production.
2. Inventariar deployment e variáveis backend separadamente.
3. Remover fallback apenas em mudança revisável após preparar configuração de cada ambiente.
4. Validar configuração sem valores secretos em erros/logs.
5. Separar migrations e seeds do build Production.

Nenhuma query, migração, geração de cliente, build ou teste foi executado. Consulte [relatório consolidado](ETAPA_06_1H_DISCOVERY_REPORT.md).

