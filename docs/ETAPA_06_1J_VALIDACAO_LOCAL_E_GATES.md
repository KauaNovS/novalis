# NOVALIS — Etapa 06.1-J: validação local e gates

**Data:** 05/12/2026. **Escopo:** validar as correções locais e consolidar os bloqueios para publicação. **Banco:** nenhuma conexão, migração, seed ou escrita foi executada.

## Estado preservado

- Repositório: `KauaNovS/novalis`.
- Branch: `codex/novalis-incorporadoras-ui`.
- HEAD de referência: `d98f98a48b79d0ca58a8ef4fb256443bd8d9b6e5`.
- Alterações locais preexistentes mantidas. `next-env.d.ts` e `tsconfig.tsbuildinfo`, gerados pelos comandos de validação, foram restaurados.
- Nenhuma credencial ou URL de conexão foi revelada.

## Validação executada

| Verificação | Resultado |
|---|---|
| Testes unitários web | 15/15 aprovados |
| Typecheck web | Aprovado |
| Lint web | Sem erros; 292 avisos existentes |
| Testes backend | 7/7 aprovados em 3 arquivos |
| Typecheck backend | Aprovado |
| Build backend | Aprovado |
| Lint backend | Aprovado |
| Build Next.js local | Aprovado com `next build --webpack`, usando URL sintética local; não valida o ambiente Vercel |
| Banco / Prisma com conexão | Não executado |

O build Next.js padrão tentou usar Turbopack e foi impedido no Windows pela criação de junctions no ambiente de execução. O fallback oficial com Webpack concluiu compilação e geração de páginas estáticas. Consulte o [guia oficial de atualização para Next.js 16](https://nextjs.org/docs/app/guides/upgrading/version-16).

## Ajustes locais nesta etapa

- Adicionados testes do guard de conexão do Prisma no backend, cobrindo ausência de fallback, recusa de host Production em Preview e compatibilidade entre ambiente e host esperado.
- O backend deixou de registrar mensagem e stack brutas de exceções na rota tratada; os logs usam campos limitados e a resposta Production é genérica.
- O build web do branch local não executa `db push` nem seed.

## Bloqueios para publicar

1. **Identidade Production:** a variável manual `DATABASE_URL` é Production-only e sensível. O destino efetivo ainda não foi correlacionado com projeto e branch Neon. `neon-blue-kite/main` é apenas candidato provável; `novalis/production` aparece arquivada.
2. **Preview:** host/branch do banco usado pelo fallback da integração não foram comprovados. Os marcadores exigidos pelos guards ainda não estão comprovados nas variáveis do Vercel; publicar a versão atual pode falhar de forma segura.
3. **Backend:** o repositório publica imagem no GHCR, mas o serviço que executa a imagem, digest/commit ativos, escopos de variáveis e banco usado continuam desconhecidos.
4. **Production `main`:** a versão remota consultada ainda executa `prisma db push --accept-data-loss` e `prisma/seed.js` durante o build. O deploy de Production não deve avançar antes de corrigir e revisar esse pipeline.
5. **Deploy verificável:** o build local não comprova a configuração Vercel, os dados ou o runtime do backend.

## Decisão dos gates

| Gate | Situação | Próxima evidência necessária |
|---|---|---|
| 0 — identidade Production | BLOQUEADO | Hostname efetivo e IDs do projeto/branch confirmados por Owner, sem URL ou credenciais |
| 1 — isolamento Preview | BLOQUEADO | Projeto/branch Preview independentes e variáveis por ambiente confirmadas |
| 2 — integridade | PARCIAL | Testes locais passaram; falta validar com banco Preview isolado e dados descartáveis |
| 3 — backend | BLOQUEADO | Plataforma, serviço, imagem ativa e destino DB identificados |
| 4 — publicação | BLOQUEADO | Gates 0–3 resolvidos; pipeline de Production corrigido e deploy validado |

Até resolver os gates 0 e 1, não publicar, não criar branch/banco externo, não rodar migrations, seeds ou `db push`, e não alterar variáveis da Vercel/Neon. A confirmação solicitada ao Owner deve conter somente hostname e IDs de projeto/branch; nunca a URL completa nem segredos.

## Referências

- [Etapa 06.1-I — identidade e rastreabilidade](ETAPA_06_1I_IDENTITY_RESOLUTION.md)
- [Revisão de segurança](ETAPA_06_1I_SECURITY_REVIEW.md)
- [Identidade do backend](BACKEND_DEPLOYMENT_IDENTITY.md)
- [Plano de isolamento](NOVALIS_ENVIRONMENT_ISOLATION_PLAN.md)
