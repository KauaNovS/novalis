# NOVALIS — Etapa 06.1-H: relatório de descoberta

**Data:** 05/12/2026  
**Modo:** descoberta somente leitura. Nenhum serviço, banco ou aplicação foi alterado. Foi corrigida apenas a referência de SHA Preview no relatório da Etapa 06.1-G.  
**Decisão:** Gate 0 continua **BLOQUEADO**. A conexão Production não foi associada inequivocamente a um projeto e branch Neon.

## 1. Objetivo e estado inicial

Identificar infraestrutura/caminhos de conexão, preservar o estado local e determinar se há evidência para liberar isolamento do Preview.

- Repositório: `KauaNovS/novalis`; branch local `codex/novalis-incorporadoras-ui`.
- HEAD local: `d98f98a48b79d0ca58a8ef4fb256443bd8d9b6e5`.
- Worktree já continha alterações rastreadas e arquivos novos de etapas anteriores; tudo foi preservado.
- Deployment Production: branch `main`, SHA `b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd`.
- Preview mais recente: SHA `79ef70cdbbb94b4fd6529d13145ac75dae067af6`. Não é a SHA do worktree local.

## 2. Ferramentas e escopo

Foram consultados conectores Vercel/Neon disponíveis, repositório, deployments e documentação oficial relevante. Revisões especializadas cobriram arquitetura, Neon/PostgreSQL, Vercel/CI, Prisma, segurança e testes. Nenhum segredo foi revelado. A tentativa de inspecionar a interface do navegador não produziu inventário utilizável; variáveis compartilhadas continuam desconhecidas.

## 3. Evidências

| Item | Classificação | Evidência / limite |
|---|---|---|
| Projeto Vercel `novalis` | **CONFIRMADO** | ID `prj_Nw2I5Wc8u5UVPBrihqESpIEZtFuV`. |
| Deployment Production | **CONFIRMADO** | READY em `main`, SHA `b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd`. |
| Preview mais recente | **CONFIRMADO** | SHA `79ef70cdbbb94b4fd6529d13145ac75dae067af6`. |
| `DATABASE_URL` Production | **CONFIRMADO** | Manual, Secret/Sensitive, Production-only, criada por Kaua em 29/08/2026; consulta retornou `decrypted=false`. Host não disponível. |
| Origem/endpoint da URL Production | **NÃO COMPROVADO** | Não há vínculo legível entre variável manual e integração Neon. |
| `neon-blue-kite/main` | **CONFIRMADO** | Projeto `bitter-cake-78773510`, branch `br-nameless-base-aw803asj`; isso não prova ser destino do app. |
| `novalis/production` | **CONFIRMADO** | Projeto `fragrant-morning-31155214`, branch `br-nameless-star-ay0847bb`; isso não prova ser destino do app. |
| Projeto/branch Neon de Production | **NÃO COMPROVADO** | Nenhum candidato ligado à variável consumida pelo Prisma. |
| Variáveis integradas `NOVALIS_*` | **CONFIRMADO** | Inventário marca Preview e Production; não prova valor efetivo nem vínculo à variável manual. |
| Variáveis compartilhadas | **BLOQUEADO** | Conector não enumerou escopo compartilhado; UI não produziu evidência utilizável. |
| Backend Express em Production | **NÃO COMPROVADO** | Código separado existe, deployment/host não identificado. |
| Conexão efetiva de Preview | **NÃO COMPROVADO** | Código publicado tem fallback para `NOVALIS_DATABASE_URL`; destino runtime desconhecido. |

## 4. Diagnóstico

- Next.js usa `prisma/schema.prisma`, que declara `DATABASE_URL` e não `directUrl`.
- O `src/lib/prisma.ts` publicado em Production tem fallback `DATABASE_URL || NOVALIS_DATABASE_URL`.
- Existe backend Express separado e outro `PrismaClient` em `backend/src/modules/api/intelligenceRoutes.ts`.
- A rota `/health` indica vida do processo, não identidade do banco.
- O worktree contém guardas de ambiente não publicadas; marcadores não aparecem no inventário project-scoped, mas podem estar no escopo compartilhado.
- Publicar guardas sem conferir os valores pode impedir a inicialização de módulos Prisma.

## 5. Risco imediato

**Risco potencial, não incidente comprovado:** Preview não tem isolamento demonstrado. Até identificar o destino, não executar nele seed, migration ou gravações sensíveis. Não há evidência de que Preview escreva em Production.

## 6. Ações

**Executadas:** auditorias read-only de metadados, deployments, código Prisma, inicialização, scripts e testes existentes; corrigida a SHA Preview no relatório 06.1-G.

**Não executadas:** descriptografia/repetição de leitura de segredo, SQL, testes, build, migration, seed, escrita em banco, alteração externa, criação de recurso, deploy, commit ou push.

## 7. Próximo procedimento

1. Owner Vercel verifica localmente destino da `DATABASE_URL` Production e variáveis compartilhadas, sem enviar URL/credenciais; registrar só hostname e IDs.
2. Comparar hostname com endpoint e branch no Neon.
3. Identificar o deployment/serviço do backend e sua conexão.
4. Reavaliar Gate 0. Runtime temporário é alternativa excepcional e exige diff, revisão, plano de rollback e autorização separada.
5. Com identidade comprovada, planejar isolamento Preview e validar em ambiente não produtivo.

## 8. Gates

- Gate 0 — identidade: **BLOQUEADO**.
- Gate 1 — isolamento: **BLOQUEADO** (Preview e escopo compartilhado desconhecidos; fallback publicado).
- Gate 2 — integridade operacional: **NÃO AVALIADO**; nenhum teste foi executado.
- Gate 3 — publicação: **BLOQUEADO**; nenhuma publicação autorizada/realizada.

## 9. Relatórios especializados

- [Arquitetura](ARCHITECTURE_AUDIT.md)
- [Identidade Neon/PostgreSQL](NEON_DATABASE_IDENTITY_AUDIT.md)
- [Vercel/Production](VERCEL_PRODUCTION_AUDIT.md)
- [Conexões Prisma](PRISMA_CONNECTION_AUDIT.md)
- [Segurança](SECURITY_AUDIT.md)
- [Matriz de testes](DATABASE_ISOLATION_TEST_REPORT.md)

