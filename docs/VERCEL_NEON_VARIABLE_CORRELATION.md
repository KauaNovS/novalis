# NOVALIS — correlação de variáveis Vercel e Neon (Etapa 06.1-L1.2)

**Data:** 06/12/2026. Metadados Vercel consultados; nenhum secret foi revelado.

## Rechecagem administrativa em 06/12

- Projeto Vercel: `novalis`, ID `prj_Nw2I5Wc8u5UVPBrihqESpIEZtFuV`.
- `DATABASE_URL` e `DIRECT_URL`: escopo Production, manuais e sensíveis.
- `NOVALIS_DATABASE_URL` e variáveis integradas correlatas: Preview + Production, integration-store secrets.
- Os valores não foram retornados pela leitura individual; a listagem sem descriptografia fornece só metadados.
- A leitura do store `store_B8cdSmeeM2BrqaFa` confirmou a integração Neon `neon-blue-kite`, recurso externo `bitter-cake-78773510`, vinculada ao projeto Vercel NOVALIS nos ambientes Preview e Production, com prefixo `NOVALIS`.
- O Owner informou que consultou diretamente o Neon e confirmou a branch `main` (`br-nameless-base-aw803asj`) e endpoint `ep-ancient-math-awdxrgpn`; o Neon MCP nesta sessão continua falhando com `Unknown tool`, então esses detalhes não foram reconsultados independentemente.
- A associação do store não prova o destino do `DATABASE_URL` manual Production. A aplicação prioriza `DATABASE_URL`; esse host continua sem correlação. Também falta comprovar qual branch o runtime Preview está usando.
- Production: último deployment `READY`, `main`, SHA `b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd`.
- Preview: último deployment `READY`, branch `codex/novalis-incorporadoras-ui`, SHA `79ef70cdbbb94b4fd6529d13145ac75dae067af6`.
- A branch remota GitHub confirma o SHA Preview; o checkout local `d98f98a...` ainda não está no remoto.
- Neon MCP falha com `Unknown tool`; CLI `neonctl` ausente. O vínculo administrativo entre store Vercel e projeto Neon foi confirmado pela API Vercel, mas a conexão efetiva Production ainda está incompleta.

**Importante:** a aplicação não usa `DIRECT_URL` no schema Prisma deste checkout. A declaração atual tem apenas `url = env("DATABASE_URL")`; não há `directUrl`. Assim, não está comprovado que migrations usem `DIRECT_URL`.

## Metadados históricos (consulta de 05/12)

| Variável | Escopo anteriormente observado | Origem/tipo | Host, projeto e branch |
|---|---|---|---|
| `DATABASE_URL` | Production | Manual, sensível | Desconhecidos |
| `DIRECT_URL` | Production | Manual, sensível | Desconhecidos; schema Prisma local não declara `directUrl` |
| `NOVALIS_DATABASE_URL` | Preview + Production | Integração Neon para o projeto `bitter-cake-78773510` | Branch reportada como `main`; valor de runtime e branch do Preview não foram expostos |
| Outras `NOVALIS_*` | Preview + Production | Integração Neon | Destinos desconhecidos |

Essa tabela é uma fotografia histórica, não foi revalidada nesta etapa. Valores não foram descriptografados nem copiados.

## Caminho de código observado localmente

```text
Vercel Web → DATABASE_URL (conforme schema Prisma) → PrismaClient
Backend runtime → process.env → guarda local → PrismaClient próprio → datasource DATABASE_URL
```

O código prova qual variável o datasource lê, não qual destino está associado ao valor em runtime. O caminho remoto de Preview e os fallbacks devem ser conferidos na revisão implantada e nas configurações atuais da Vercel.

## Pendências de correlação

- Confirmar escopos atuais de `DATABASE_URL`, `DIRECT_URL` e `NOVALIS_*` sem revelar valores.
- Correlacionar hostname e Project/Branch ID do `DATABASE_URL` manual de Production.
- Confirmar branch efetiva do deployment Preview e runtime do backend.
- Consultar shared environment variables, Production Branch, Root Directory, Build Command e Git Integration.
- Confirmar se a aplicação implantada corresponde ao código local guardado.

Consulte [solicitação ao Owner](OWNER_CONFIRMATION_REQUEST_FINAL.md). Não colar connection strings, usuários, senhas ou tokens no chat.
