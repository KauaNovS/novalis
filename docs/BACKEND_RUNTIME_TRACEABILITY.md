# Rastreabilidade do runtime do backend

**Data:** 05/12/2026. **Resultado:** parcialmente rastreável; hosting e banco do serviço ativo não comprovados.

## O que o repositório comprova

- A API Express está em `backend/src/index.ts` e instancia o router após validar marcadores de ambiente.
- `backend/src/modules/api/intelligenceRoutes.ts` cria seu próprio `PrismaClient`, independente do singleton web.
- `/health` informa status do processo; não confirma conectividade nem identidade do banco.
- `backend/Dockerfile` cria imagem de runtime Node e executa `node dist/index.js`; Docker não aplica migrations ou seed.
- `.github/workflows/ci.yml` publica imagem `ghcr.io/KauaNovS/novalis` em push para `main`, com tags incluindo SHA.
- `.github/workflows/deploy.yml` publica somente a aplicação web no Vercel; não faz deploy da API.

## O que não foi comprovado

- Provedor/serviço de hosting que executa o container.
- Serviço ativo, digest e commit atualmente em execução.
- Variáveis e escopos do runtime.
- Hostname, Project ID e Branch ID Neon usados pelo backend.
- Se backend compartilha o banco da aplicação web ou deve ter banco próprio.

O workflow de GHCR apenas constrói e publica artefato; não demonstra onde esse artefato é executado.

## Riscos identificados

- Alguns handlers e importadores registravam ou devolviam mensagens de exceções internas. Esta etapa introduziu mensagens públicas genéricas e logging limitado à operação e classe de erro em `backend/src/config/safeErrors.ts`.
- O `docker-compose.yml` contém credenciais de exemplo em texto claro, exclusivamente no contexto de desenvolvimento local. Não usar como credenciais externas; migrar para variáveis obrigatórias em etapa própria.
- O `docker-compose.yml` referencia `backend/scripts/init-db.sql`, ausente no worktree; a configuração local precisa ser revisada antes de usar Compose.
- O backend tem um guard de hostname, mas hostname/markers sozinhos não comprovam os IDs do projeto e branch.

## Informação administrativa necessária

Um Owner deve informar: nome/provedor do serviço, nome do serviço, digest ou tag da imagem ativa, SHA de origem e IDs do projeto/branch Neon. Não enviar tokens, URL completa, senha ou qualquer valor de variável.
