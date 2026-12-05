# Relatório de estabilização do core NOVALIS

**Data:** 5 de dezembro de 2026  
**Branch:** `codex/novalis-incorporadoras-ui`  
**Base preservada:** `a01d10e` — `fix: harden Novalis core and reconcile TAG data`  
**Escopo:** build Next.js, dependências, lint, CI/CD e migração de recuperação de senha.

## 1. Estado inicial

- A branch estava limpa e continha `a01d10e`; o commit permanece intacto.
- O checkout tinha um `.npmrc` com cache absoluto de uma máquina Windows.
- `npm run build` executava `prisma generate && next build`. `db:push`, `db:seed` e `backend/db:migrate` eram comandos separados.
- `postinstall` executava somente geração de clientes Prisma. Não havia `prebuild`, `predev` ou seed automático associado ao build.
- O workflow de CI usava Node 20, não executava o lint web e não auditava dependências.
- Existia um workflow de deploy que dispara produção quando há push para `main`; nenhum push ou deploy foi feito nesta etapa.
- A migração `20261205_password_reset_tokens` estava criada, mas não aplicada.

## 2. Diagnóstico e resolução do build Next.js

O script neste checkout não executava `db push --accept-data-loss`, migração ou seed. A mensagem que motivou o bloqueio não correspondia ao script atual da branch. A compilação foi executada depois de conferir os scripts, os hooks npm, o Prisma e os workflows. O Next compilou rotas de API que usam Prisma, mas elas não foram invocadas para gerar páginas.

As primeiras tentativas encontraram dois problemas do ambiente:

1. `next/font/google` tentava baixar Inter durante o build, mas o ambiente não alcançava Google Fonts. O layout passou a usar a pilha sans-serif local.
2. Turbopack confundia a raiz do projeto com um `package-lock.json` do diretório pai e, em ambiente restrito, falhava ao iniciar processos auxiliares. A raiz Turbopack foi fixada no checkout. O build final executado com a permissão de processo necessária terminou com sucesso usando Turbopack.

O comando final `npm run build` executou `prisma generate` e `next build`; validou TypeScript e gerou as 80 páginas estáticas. Não conectou ao banco. A versão fixada do Next passou de 16.3.1 para 16.5.0 para corrigir os avisos críticos/altos reportados pelo registry. O build apresentou o aviso conhecido de que Next 16 ainda aceita React 18, mas recomenda React 19 antes do Next 17; a migração do React ficou fora do escopo.

## 3. Auditoria de dependências

Foi usado `npm audit --json` e conferido o caminho das dependências no código. Os números encontrados no início não bateram com o resumo anterior: o registry reportou 6 vulnerabilidades no web e 26 no backend (32 no total; 4 críticas, 14 altas e 14 moderadas). O número 31 citado no relatório anterior não foi confirmado pela consulta atual.

### Web — situação inicial e tratamento

| Pacote inicial | Versão | Gravidade | Exposição/caminho | Correção |
|---|---:|---|---|---|
| `next` | 16.3.1 | Crítica, alta e moderada | Framework servido ao público; advisories incluem execução remota no host Windows e Image Optimization, SSRF, cache e disclosure. GHSA-p293-qw3h-jr36, GHSA-2xp9-vwfh-vxw4, GHSA-vcvr-r3jv-pc5j, GHSA-2464-fhr4-w9xw, GHSA-673q-mjm6-r5xr e outros avisos do pacote. | Atualizado para 16.5.0, versão indicada como corrigida pelo audit. |
| `postcss-selector-parser` | 6.1.4 | Moderada | Transitiva do pipeline CSS; risco de consumo de CPU em padrões maliciosos. GHSA-rj75-hqrm-r3gf. | Audit fix compatível. |
| `sharp` | 0.35.3 | Alta | Transitiva de otimização de imagem; avisos em libheif/librsvg. GHSA-rgj7-g3m4-5g8c e GHSA-wq5f-xc86-pv6w. | Audit fix compatível para 0.35.6. |
| `source-map-js` | 1.2.1 | Alta | Transitiva, parsing de source maps com potencial de negação de serviço. GHSA-68fv-2mgg-jv7q. | Audit fix compatível. |
| `xlsx` | 0.18.5 | Alta | Dependência direta, mas não usada pelo app web; prototype pollution e ReDoS. GHSA-4r6h-8v6p-xvw6 e GHSA-5pgg-2g8v-p4x9. | Removida do pacote web por não ter uso no código. |
| `zod` | 3.25.76 | Alta | Dependência direta não importada pelo web; validação de coleções grandes pode consumir memória. GHSA-mrhx-c7xc-m3w5. | Removida por não ter uso no código. |

Os advisories adicionais de Next ficaram cobertos pela atualização do pacote; o relatório npm atual é a fonte da lista completa associada a essa versão.

### Backend — situação inicial e tratamento

| Pacote/cadeia inicial | Versão | Gravidade | Exposição/caminho | Correção |
|---|---:|---|---|---|
| `@vitest/ui`, `vitest`, `tinypool` e `@vitest/coverage-v8` | 1.6.1 / 0.8.4 | Crítica | Ferramentas de testes; o UI exposto podia ler/executar arquivos e a cadeia de workers tinha gadgets de prototype pollution/RCE. GHSA-5xrq-8626-4rwp, GHSA-5gmw-xhrv-c9v3 e GHSA-85c8-ppgw-ccpr. | Atualizados em conjunto para Vitest 5.1.2 e complementos 5.1.2. |
| `sharp` | 0.33.5 | Alta | Dependência direta do processamento de imagens; vulnerabilidades herdadas de libvips, libheif e librsvg. CVE-2026-33327, CVE-2026-33328, CVE-2026-35590, CVE-2026-35591, GHSA-rgj7-g3m4-5g8c e GHSA-wq5f-xc86-pv6w. | Atualizado para 0.35.6. |
| `@typescript-eslint/*`, `minimatch` | 6.21.0 / 9.0.3 | Altas | Cadeia de lint/análise TS; ReDoS em padrões minimatch. GHSA-3ppc-4f35-3m26, GHSA-7r86-cg39-jmmj e GHSA-23c5-xmqv-rm74. | Parser e plugin atualizados para 8.74.0; removida a cadeia legada do ESLint 8. |
| `vite`, `vite-node`, `esbuild` | 5.4.21 / 1.6.1 / 0.21.5 | Alta/moderada | Ferramentas de testes; advisories de path traversal, exposição UNC/execução de editor em Windows, e acesso ao servidor de desenvolvimento. Inclui GHSA-4w7w-66w2-5vf9 e GHSA-587h-7wmj-h5pm. | Atualização do Vitest 5 corrigiu a cadeia transitiva. |
| `xlsx` | 0.18.5 | Alta | Parser usado no importador administrativo de tabelão; arquivo enviado é lido por `XLSX.read`. Há limite de upload de 25 MB. GHSA-4r6h-8v6p-xvw6 e GHSA-5pgg-2g8v-p4x9. | Atualizado para 0.20.3 pelo tarball oficial SheetJS, pois o pacote público npm está desatualizado; o mantenedor indica a CDN oficial como fonte. |
| `zod` | 3.25.76 | Alta | Dependência direta sem importação no código do backend; risco de esgotar memória em coleções excessivas. GHSA-mrhx-c7xc-m3w5. | Removido por não ter uso. |
| `@typescript-eslint/*`, `eslint`, `glob`, `rimraf`, `file-entry-cache`, `flat-cache` | 6.21.0 / 8.57.1 e transitivas | Moderada/alta | Ferramentas de lint, não caminho de requisição em produção. | Atualizados para typescript-eslint 8.74.0 e ESLint 10.16.0 com configuração flat. |
| `bull`, `uuid`, `nodemon` e transitivas | 4.16.5 / 9.0.1 / 3.1.14 | Moderada | Presentes no manifesto, sem importação no backend. UUID do schema é função Prisma, não o pacote npm `uuid`. | Removidos por não terem uso. |

O Multer permaneceu em 2.5.0. A instalação limpa do backend terminou com **0 vulnerabilidades**; a instalação limpa web também terminou com **0 vulnerabilidades**. Os lockfiles foram atualizados. O pacote XLSX tem origem explícita no CDN do mantenedor porque o registry npm não distribui a versão corrigida; isso adiciona dependência de disponibilidade dessa CDN na instalação limpa.

## 4. Migração de recuperação de senha

- `PasswordResetToken` no Prisma corresponde às colunas, índice único, índice por usuário/expiração e FK com `ON DELETE CASCADE` da migração.
- O fluxo gera token aleatório, grava somente SHA-256, expira em 30 minutos e marca tokens como consumidos numa transação antes de atualizar a senha.
- A resposta de solicitação é genérica para usuário existente/inexistente. Se o envio falhar, invalida o token criado.
- O código exige `RESEND_API_KEY`, `EMAIL_FROM` e `NEXT_PUBLIC_APP_URL`; sem esses valores, responde 503. O JWT segue dependendo de `JWT_SECRET` para autenticação.
- Não foi verificada entrega real de e-mail, provedor, DNS/domínio ou rotação de sessão após reset.
- A migração **não foi aplicada**. Procedimento futuro: backup verificável, restaurabilidade comprovada, aplicar em homologação com `prisma migrate deploy`, confirmar criação da tabela/FK/índices e testar token vencido, reutilizado, envio e login; repetir em produção em janela aprovada com plano de rollback/restauração.

## 5. CI/CD

- CI agora usa Node 22, executa lint web, testes de catálogo, typecheck, validação Prisma e build. O script de build permanece independente de migrações/seeds.
- O job de segurança instala e audita web e backend e executa Trivy.
- Backend usa Node 22 na etapa de compilação Docker e Node 20 no runtime. Testes usam banco/Redis efêmeros de CI conforme workflow existente.
- A configuração local `.npmrc` com cache absoluto Windows foi removida. Caches e cobertura passaram a ser ignorados pelo Git.
- O workflow de deploy continua configurado para produção em push à `main`; a ação desta tarefa não fez push. Uma publicação futura continuará condicionada ao fluxo atual e às credenciais do projeto.
- O build Docker não foi executado porque Docker não foi verificado disponível neste ambiente. O workflow real do GitHub também não foi disparado nesta branch.
- A revisão independente solicitada não retornou resultados nesta sessão; as revisões paralelas de segurança e migração não foram concluídas. A revisão do código e dos scripts descrita neste relatório é manual e não substitui essa leitura independente.

## 6. Testes e evidências

| Item | Situação | Evidência |
|---|---|---|
| Build Next.js | Aprovado | `npm run build`; Next 16.5.0 compilou, validou TS e gerou 80 páginas. |
| Build Backend | Aprovado | `npm run build` executa TypeScript compiler sem erro. |
| Typecheck Web | Aprovado | `npm run typecheck`. |
| Typecheck Backend | Aprovado | `npm run type-check`. |
| Lint Web | Aprovado com dívida técnica | `npm run lint`: 0 erros e 293 avisos em código existente. Os avisos incluem `any`, links HTML internos e padrões React hooks; regras de legado foram mantidas como aviso, não tratadas como correção concluída. |
| Lint Backend | Aprovado | ESLint 10 flat config; `npm run lint`. |
| Testes web | Aprovado | 3 testes: 169 unidades, enquadramentos 128/24/17 e correção da unidade do 2º pavimento/final 08. |
| Testes backend | Aprovado | 2 arquivos, 2 testes; cobertura do conjunto executado 100% (somente 2 arquivos de teste). |
| Prisma | Aprovado | `npx prisma validate` com URL fictícia; schema válido. |
| Segurança npm web | Aprovado | `npm audit`: 0 vulnerabilidades. |
| Segurança npm backend | Aprovado | `npm audit`: 0 vulnerabilidades. |
| Migração | Pendente / não aplicada | `prisma/migrations/20261205_password_reset_tokens`. |
| CI remoto / imagem Docker | Pendente | Não executados nesta branch. |
| Banco conectado | Não alterado | Sem `db push`, migração ou seed; nenhuma operação de escrita. |
| Publicação | Não executada | Sem push e sem deploy Vercel. |

## 7. Riscos e pendências

1. Resolver os 293 avisos do lint web em trabalho dedicado; a compilação e o typecheck passam, mas o lint não está sem avisos.
2. Planejar a migração React 18 para 19 antes de subir para Next 17.
3. Executar a imagem Docker e CI remoto em PR/homologação antes de publicar.
4. Planejar aplicação da migração de reset somente após backup e validação em homologação.
5. Configurar e testar credenciais/domínio do Resend, `EMAIL_FROM`, URL da aplicação e `JWT_SECRET` no ambiente pretendido, sem compartilhar segredos no relatório.
6. Avaliar política de retenção/limpeza de tokens expirados e entrega de e-mail; não há teste ponta a ponta desse fluxo nesta rodada.
7. O upload de planilhas aceita até 25 MB; adicionar limites semânticos de linhas/colunas e testes de arquivos hostis seria uma defesa adicional para processamento de arquivos não confiáveis.
8. O workflow de produção continua acionado por push em `main`; evitar merge/push de produção até a revisão e aprovação do operador.

## 8. Próximos passos recomendados

1. Corrigir os avisos de lint web em lotes pequenos, mantendo CI observável.
2. Validar reset de senha em homologação depois de preparar e aplicar a migração com backup confirmado.
3. Executar CI completo e build Docker num PR, revisar artefatos e só então planejar publicação.
4. Retomar arquitetura SaaS e permissões após esta estabilização, sem misturar essa fase com redesign.

## Resultado executivo

O core está tecnicamente compilável e as duas árvores npm terminam sem vulnerabilidades reportadas. Build Next, build backend, testes, typechecks, schema Prisma e lint backend passaram. O lint web passou sem erros, mas ainda apresenta 293 avisos. A migração não foi aplicada; CI remoto, Docker e recuperação por e-mail não foram exercitados ponta a ponta. Não houve alteração em banco nem publicação.
