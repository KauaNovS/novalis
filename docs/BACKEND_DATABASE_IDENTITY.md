# NOVALIS — identidade de runtime do backend

**Resultado:** backend parcialmente rastreado no código, não identificado na infraestrutura ativa.

## Caminho do código local

`process.env` do serviço Express → validação `assertBackendDatabaseEnvironment` → import dinâmico do router → `new PrismaClient()` em `backend/src/modules/api/intelligenceRoutes.ts` → datasource Prisma `DATABASE_URL` de `prisma/schema.prisma`.

O serviço requer variáveis explícitas, mas esses guards locais não provam que os markers configurados representem o Neon correto. `/health` indica somente processo ativo, não conectividade nem identidade do banco.

## CI e container

- `.github/workflows/ci.yml` publicado em main constrói imagem e publica no `ghcr.io/KauaNovS/novalis` em push para `main`.
- `backend/Dockerfile` remoto usa build TypeScript e inicia `node dist/index.js`; não determina hospedagem nem configuração de runtime.
- Workflow de deploy Vercel publica a aplicação web, não a API.
- Não foram encontrados manifests de Railway, Render, Fly.io, Kubernetes ou outro runtime no inventário local anterior.

## Desconhecidos

Provedor, nome do serviço, ambiente ativo, digest/tag e SHA em execução, variáveis configuradas e Project/Branch ID Neon. O GHCR é apenas registry, não runtime. Não foi possível atualizar a consulta do conector Neon nesta sessão.

## Ação do Owner

Informar somente provedor/nome do serviço, tag ou digest de imagem ativa, SHA origem e IDs do banco Neon. Não enviar URL de conexão, senha, token, env file ou logs que contenham segredos.
