# NOVALIS — identidade final do runtime Backend (Etapa 06.1-L1.2)

**Estado:** caminho no código parcialmente confirmado; runtime e banco desconhecidos.

## Evidência local

- `backend/src/index.ts`: executa a guarda `assertBackendDatabaseEnvironment(process.env)` antes de importar o router.
- `backend/src/modules/api/intelligenceRoutes.ts`: cria um PrismaClient separado.
- `prisma/schema.prisma`: datasource PostgreSQL usa `DATABASE_URL`.
- Workflows locais podem construir/publicar imagem GHCR; isso, sozinho, não prova que exista serviço ativo nem qual imagem está sendo executada.

## Identidade operacional

| Campo | Resultado |
|---|---|
| Provedor/serviço ativo | Desconhecido |
| Ambiente e deployment | Desconhecidos |
| Commit em execução | Desconhecido |
| Imagem e digest | Desconhecidos |
| Variável de conexão efetiva | `DATABASE_URL` pelo datasource, valor/configuração do runtime desconhecidos |
| Neon Project ID / Branch ID | Desconhecidos |

O endpoint `/health` não demonstra conectividade ou identidade do banco. É necessária confirmação administrativa do serviço de hosting e comparação local do hostname da conexão com o Neon. Não enviar secrets.
