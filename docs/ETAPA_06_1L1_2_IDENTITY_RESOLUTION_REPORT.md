# NOVALIS — Etapa 06.1-L1.2: relatório de resolução de identidade

**Data da checagem:** 06/12/2026  
**Resultado:** investigação concluída até o limite dos acessos disponíveis; identidades externas permanecem desconhecidas.

## Objetivo

Correlacionar as conexões efetivamente usadas por Development, Preview, Production e Backend com projetos, branches e endpoints Neon, sem revelar secrets, conectar por tentativa ou alterar serviços.

## Ferramentas e evidências consultadas

- Catálogo de ferramentas desta sessão: sem conectores Neon, Vercel ou GitHub disponíveis.
- Computer Use: inventário retornou `browsers: []` e indisponibilidade de acesso ao navegador local.
- Repositório local: branch `codex/novalis-incorporadoras-ui`, HEAD `d98f98a48b79d0ca58a8ef4fb256443bd8d9b6e5`.
- Referência local da branch: 4 commits à frente e 0 atrás de `origin/codex/novalis-incorporadoras-ui`; o remoto não foi consultado nesta sessão.
- CLI Vercel: não instalada; vínculo `.vercel/project.json` ausente.
- `git diff --check`: aprovado (código 0; apenas aviso de conversão LF/CRLF).
- Relatórios L1 anteriores, código Prisma, inicialização do backend e workflows locais.

Não foram acessados arquivos `.env`, descriptografados secrets, feitas conexões SQL, executadas migrations/seeds/testes, nem alterados serviços externos.

## Novas conclusões locais

1. O datasource Prisma usa `DATABASE_URL` em `prisma/schema.prisma:10-13`.
2. O web cria o cliente Prisma em `src/lib/prisma.ts:6-14`, com guarda local de ambiente antes da criação.
3. O backend valida seu ambiente em `backend/src/index.ts:7-14` e cria outro `PrismaClient` em `backend/src/modules/api/intelligenceRoutes.ts:21`.
4. Isso prova os caminhos no código local, mas não prova qual URL está configurada nos runtimes nem qual host foi alcançado.
5. `.github/workflows/ci.yml` inclui valores de teste/local para CI. Eles não identificam qualquer banco Neon de produção.
6. `.github/workflows/deploy.yml` usa secrets de deploy e workflow manual condicionado à branch `main` e aprovação booleana. A existência do workflow não prova que Vercel/GitHub ou backend estejam publicados com o HEAD local.
7. A investigação local do backend não identificou provedor, serviço ativo, digest ou banco efetivo.

## Correlação e confiança

| Ambiente/caminho | Resultado | Evidência suficiente para identificar Neon? |
|---|---|---|
| Development | Desconhecido | Não |
| Preview | Desconhecido | Não |
| Production | Desconhecido | Não |
| Backend | Desconhecido | Não |
| Prisma web e API backend | Parcialmente comprovados no código local | Não identifica host/branch |
| Variáveis Vercel ↔ endpoints Neon | Não revalidado nesta sessão | Não |

Os relatórios de 05/12 contêm metadados históricos da Vercel e candidatos Neon, mas não foram atualizados por consulta administrativa nesta sessão. A captura anterior do Neon Connect é evidência histórica de um endpoint na tela `neon-blue-kite/main`; não demonstra vínculo com qualquer ambiente NOVALIS.

## Limitações e decisão

A indisponibilidade dos conectores e do navegador impede a correlação administrativa necessária. Não inferi identidade pelos nomes das variáveis, projetos ou branches. Gate de identidade permanece bloqueado; ver [status final](ETAPA_06_1L1_2_FINAL_STATUS.md) e [confirmações necessárias](OWNER_CONFIRMATION_REQUEST_FINAL.md).
