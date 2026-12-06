# Estratégia de migrations do NOVALIS

**Data:** 05/12/2026. **Decisão:** não executar migrations até identificar e reconciliar o banco de cada ambiente.

## Inventário do repositório

Há três diretórios em `prisma/migrations`:

1. `20260829_novalis_intelligence_base`: adiciona colunas e tabelas de planta/importação/evidências. Parte do SQL é idempotente com `IF NOT EXISTS` e a migration comenta que a unique de unidade não deve ser criada antes da normalização.
2. `20260829_novalis_intelligence_unique`: cria índice único composto por projeto, torre e número de unidade. Pode falhar se houver colisões preexistentes.
3. `20261205_password_reset_tokens`: cria tabela, índices e FK de tokens de redefinição. Comandos de criação não são idempotentes e pressupõem execução única pelo histórico Prisma.

O diretório não contém `migration_lock.toml`. O schema declara PostgreSQL. Não se conectou a banco e o conteúdo de `_prisma_migrations` é desconhecido. Portanto, não está demonstrado quais migrations foram aplicadas, nem se o banco remoto está alinhado ao schema ou ao histórico local.

## Avaliação

O histórico de migrations existe, mas ainda não é confiável o bastante para um `migrate deploy`: falta o lock de provider, baseline confirmado e estado aplicado do banco. Os arquivos podem ter sido executados manualmente ou parcialmente; os relatórios de auditoria antigos não substituem a consulta segura ao estado do ambiente identificado.

`backend/package.json` tem `db:migrate` encapsulado em guard e chama `migrate dev --skip-seed`, comando próprio de desenvolvimento, não de produção. Nesta etapa, foi adicionada a opção explícita para migration não executar seed implicitamente (a CLI instalada, Prisma 5.22, confirma esse parâmetro). Não existe pipeline de migration separado para produção nesta branch.

## Plano de adoção gradual

1. Confirmar Project ID, Branch ID e hostname de Development/Preview/Production sem transmitir URLs ou credenciais.
2. Criar ou selecionar uma branch Neon descartável e isolada; só depois de a identidade de Production estar confirmada.
3. Obter snapshot consistente do schema do banco isolado, conferir `_prisma_migrations` e comparar com as três migrations e o schema Prisma. Não inferir estado por nomes de arquivos.
4. Resolver divergências e colisões no ambiente descartável. Não reescrever migration já aplicada.
5. Definir baseline documentado. Adicionar `migration_lock.toml` com provider PostgreSQL após revisar o histórico; não criar artificialmente um estado aplicado em Production.
6. Validar cada migration em clone isolado com dados representativos e plano de recuperação testado.
7. Só então preparar pipeline independente de migration com credenciais de menor privilégio, aprovação e ambiente nomeado. `migrate deploy` só entra no processo após baseline e rollback terem evidência.

## Regras

- Build não executa `db push`, `migrate *`, SQL ou seed.
- `migrate dev` e `migrate reset` são apenas para bancos Development descartáveis.
- Seed é uma tarefa explícita separada; o script de migration usa `--skip-seed` na CLI Prisma 5.22 instalada.
- Não substituir `db push` por `migrate deploy` sem reconciliação.
- A migration de índice único exige análise de duplicidade e normalização em Preview descartável antes de qualquer produção.
- Seed demonstrativo só em Development; nenhuma credencial de demonstração pode ser usada em ambiente compartilhado.
- Nenhuma etapa acima foi executada contra um banco real nesta auditoria.

## Referência

[Prisma Migrate: desenvolvimento e produção](https://www.prisma.io/docs/orm/v6/prisma-migrate/workflows/development-and-production) — `migrate dev` é somente para desenvolvimento; `migrate deploy` aplica migrations pendentes, mas não detecta drift geral nem garante que faltas no histórico sejam detectadas. O detalhe de `--skip-seed` foi verificado com `prisma migrate dev --help` da versão 5.22 instalada.
