# NOVALIS — auditoria de arquitetura (Etapa 06.1-H)

**Escopo:** mapeamento estático e administrativo, somente leitura. **Resultado:** execução parcialmente conhecida; identidades das conexões e hospedagem do backend não comprovadas.

## Componentes observados

| Componente | Evidência | Estado |
|---|---|---|
| Aplicação web | Next.js em Vercel; schema em `prisma/schema.prisma` | Confirmado |
| Cliente web | Singleton em `src/lib/prisma.ts` | Confirmado |
| Backend | Express em `backend/src/index.ts` | Código confirmado; hosting não comprovado |
| Cliente backend | Instância em `backend/src/modules/api/intelligenceRoutes.ts` | Confirmado |
| Desenvolvimento local | Compose configura PostgreSQL, Redis, pgAdmin e MinIO | Não é evidência de Production |
| CI | Build/teste backend e imagem GHCR | Destino de execução da imagem desconhecido |

## Fluxos e riscos

1. Next.js usa cliente Prisma do schema raiz.
2. Express tem outro ciclo de processo e cliente; auditar apenas Next não comprova ambiente do backend.
3. Código Production usa fallback `NOVALIS_DATABASE_URL`; host efetivo desconhecido.
4. Alteração local valida antes de importar rotas, mas não foi publicada.
5. Não foi encontrada evidência do host/deployment ativo do backend.

## Arquitetura alvo recomendada

- Configuração explícita por ambiente, sem fallback silencioso.
- Identificar variáveis e deployment web e backend separadamente.
- Verificar identidade no startup sem imprimir segredos.
- Separar migrations/seeds do build e protegê-los por ambiente.
- Usar Preview isolado e testar endpoint/branch antes de escrita.

**Pendências:** deployment/backend; hosts Production e Preview; conexão backend por ambiente; variáveis compartilhadas; revisão de guardas locais. Sem testes, build, SQL ou alterações externas. Consulte [relatório consolidado](ETAPA_06_1H_DISCOVERY_REPORT.md).

