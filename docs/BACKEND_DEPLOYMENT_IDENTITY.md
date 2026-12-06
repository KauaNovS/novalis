# Identidade do deployment backend

**Data:** 05/12/2026. **Resultado:** NÃO COMPROVADO.

Confirmado no repositório: GitHub Actions constrói/publica imagem backend no GHCR; backend/Dockerfile inicia node dist/index.js; o Express cria PrismaClient próprio em backend/src/modules/api/intelligenceRoutes.ts. /health só reporta estado do processo, não testa banco.

Para o SHA Preview 79ef70c, GitHub Actions run 47414739774 falhou na instalação de dependências para lint/test. Build & Push Docker Image e Build foram pulados. Não houve publicação de imagem para esse commit nesse run. A consulta de workflows para Production SHA b86380a não retornou execução, o que não prova ausência de imagem antiga.

Não existe manifest versionado que comprove hosting externo. GHCR é publicação/armazenamento de imagem, não evidência de container em execução.

Cadeia faltante: imagem ativa/tag/digest/commit → serviço de hosting → variáveis do serviço → hostname → Neon project/branch. Identificar no painel do serviço; compartilhar apenas identificadores não secretos.

