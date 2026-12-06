# NOVALIS — Etapa 06.0: auditoria de continuidade

**Data da auditoria:** 5 de dezembro de 2026  
**Repositório:** `KauaNovS/novalis`  
**Branch local:** `codex/novalis-incorporadoras-ui`  
**HEAD local:** `d98f98a48b79d0ca58a8ef4fb256443bd8d9b6e5`  
**Escopo:** leitura de código/configuração e validações locais. Nenhum schema, banco, branch remota, GitHub ou Vercel foi alterado.

## Resumo executivo

O checkout local contém as implementações de remediação e Etapa 05, mas o branch remoto/deploy de Preview observado ainda está no commit `79ef70c`. A `main` do GitHub e a Produção Vercel continuam no commit de agosto `b86380a`. Não houve push, PR, migração ou publicação nesta etapa.

A limitação imediata é de infraestrutura: a configuração Vercel injeta `NOVALIS_DATABASE_URL` e outras variáveis da integração de banco tanto em Preview quanto em Produção. O código usa `NOVALIS_DATABASE_URL` como fallback quando `DATABASE_URL` está ausente; Preview não tem `DATABASE_URL`, mas recebe `NOVALIS_DATABASE_URL`. Os valores foram mantidos ocultos, então não é possível afirmar que os ambientes usam o mesmo banco, nem provar que usam bancos diferentes. Até que a separação seja demonstrada e haja restauração verificável, Preview não é uma homologação segura para requests ou migrações.

As quatro entradas de trabalho existentes no checkout foram preservadas. A auditoria não criou commit e não enviou alterações. A solicitação do Kauã para publicar os commits no GitHub e deixar a Vercel atualizada fica registrada para a etapa final; este diagnóstico proíbe push/deploy e encontrou riscos que precisam ser resolvidos antes.

## 1. Estado real do Git

### Checkout local

- `git status` inicial e final: limpo.
- Branch: `codex/novalis-incorporadoras-ui`.
- HEAD: `d98f98a` — `fix: enforce tenant scopes and protect uploaded assets`.
- Upstream local armazenado: `origin/codex/novalis-incorporadoras-ui` em `79ef70c`.
- O branch local aparece quatro commits à frente desse upstream: `a01d10e`, `c10e717`, `fb7615b` e `d98f98a`.
- Clone local é shallow/grafted em `79ef70c`; não fiz fetch, rebase ou reset nesta auditoria.

### Sequência verificada no grafo local

1. `79ef70c` — `style: centralizar formulários sem logotipo ou barra lateral` (base do clone).
2. `a01d10e` — `fix: harden Novalis core and reconcile TAG data`.
3. `c10e717` — `chore: stabilize core build and dependencies`.
4. `fb7615b` — `docs: establish Novalis evolution baseline`.
5. `d98f98a` — `fix: enforce tenant scopes and protect uploaded assets`.

`a01d10e` está depois de `79ef70c` na história local. A API GitHub confirma o commit-base `79ef70c`, mas não encontra `a01d10e` nem `d98f98a`: essas alterações locais não foram publicadas no repositório remoto. O branch GitHub existe; o deploy Preview mais recente observado para ele ainda aponta para `79ef70c`.

A `main` do GitHub está em `b86380a` — `feat: adicionar models Planta, Importacao, ImportEvidence (fase 1, sem unique)`, de 29/08/2026. A Produção Vercel também está em `b86380a`. O deploy de Produção está `READY`; não representa o HEAD local desta auditoria.

### Vercel observado (somente leitura)

- Projeto: `novalis`, framework Next.js.
- Preview do branch de trabalho mais recente observado: estado `READY`, SHA `79ef70c`; portanto não contém as quatro entradas locais posteriores.
- Produção mais recente observada: estado `READY`, SHA `b86380a` em `main`.
- A Vercel apresenta domínios `novalis-tau.vercel.app`, `novalis-kaua-s-projects8.vercel.app` e `novalis-git-main-kaua-s-projects8.vercel.app`.
- Não criei deployment, alias, PR ou commit remoto.

## 2. Validações refeitas

- Web `npm run test:unit`: **8/8 testes passaram** (3 de catálogo TAG e 5 de predicados de escopo/equipe).
- Web `npm run typecheck`: passou.
- Web `npm run lint -- --quiet`: passou sem erros reportados.
- Backend `npm test`: passou; Vitest reportou 2 arquivos/2 testes.
- Backend `npm run type-check`: passou.
- Backend `npm run lint`: passou.
- `npx prisma validate` com URL fictícia `localhost`: schema válido; sem conexão ao PostgreSQL.
- Build padrão `npm run build` (Turbopack): não compilou neste Windows porque a sandbox negou criar junction para o client Prisma dentro de `.next` (erro de permissão, antes da compilação).
- Build `npx next build --webpack`: primeira tentativa sem permissão elevada foi bloqueada ao criar pasta temporária em `.next`. Repeti a compilação depois de autorizar escrita de artefatos locais, usando URL fictícia localhost: **compilou, validou TypeScript, gerou 80 páginas e terminou com sucesso**. Nenhuma migração/seed foi chamada e o PostgreSQL local fictício não estava em execução.
- O build gerou apenas alterações automáticas em `next-env.d.ts` e `tsconfig.tsbuildinfo`; ambas foram restauradas. O checkout voltou a ficar limpo.
- O build informa que Next.js 16.5 recomenda React 19 antes de Next 17; o projeto permanece em React 18.
- Auditoria `npm audit` não foi repetida. O relatório de estabilização registrou zero vulnerabilidades no lockfile web e backend após as atualizações, mas isso é o último resultado disponível, não uma verificação nova desta etapa.

Esses testes locais não são testes de integração com APIs e PostgreSQL. Os unitários de escopo testam funções puras e não provam isolamento ponta a ponta.

## 3. Remediação `a01d10e` reconciliada

O commit `a01d10e` já implementa e deve preservar:

- Autenticação em cookie HttpOnly e sessão revalidada contra usuário ativo no banco.
- Acesso CRM limitado ao corretor atribuído em clientes, negócios, atividades e interações (como no relatório; as rotas foram conferidas por amostragem nesta auditoria).
- Rotas de importação/OCR restritas a `MASTER` no backend e limite de 25 MB.
- Arquivamento em lugar de exclusão de projetos/unidades em operações indicadas pelo relatório.
- Recuperação de senha com token aleatório; apenas hash persistido; validade de 30 minutos e consumo único.
- Correção da unidade TAG do 2º pavimento, final 08, para HIS-2; os testes locais confirmam total 169 e distribuição 128 HIS, 24 permuta e 17 NR.
- Atualização do Multer para 2.5.0 e estabilização de dependências/workflows.

A migração `prisma/migrations/20261205_password_reset_tokens/migration.sql` cria a tabela, unique index do hash, índice por usuário/expiração e FK com `ON DELETE CASCADE`. Ela é aditiva em relação ao schema atual. Isso não prova que está aplicada, nem que o ambiente remoto a reconhece. Nenhuma conexão foi feita para consultar `_prisma_migrations`.

Recuperação de senha não equivale a MFA. Arquivamento não comprova política de retenção, backup ou restauração. A função de autorização do backend testada (`isMasterRole`) é um helper unitário, não uma suíte de endpoints multi-tenant.

## 4. Auditoria de conformidade com a Etapa 06

| Requisito | Estado encontrado | Evidência | O que falta | Prioridade |
|---|---|---|---|---|
| Homologação isolada | **BLOQUEADO POR INFRAESTRUTURA** | Vercel mostra variáveis `NOVALIS_*` da integração de banco com target `preview` e `production`; `src/lib/prisma.ts` cai para `NOVALIS_DATABASE_URL` quando falta `DATABASE_URL`. `JWT_SECRET` e `NEXT_PUBLIC_APP_URL` são apenas Production. | Provar/provisionar banco separado para Preview, configurar variáveis seguras próprias de Preview e validar login sem dados reais. Não há ambiente Development completo visível na configuração consultada. | P0 |
| Backup e restauração | **BLOQUEADO POR INFRAESTRUTURA** | Nenhuma evidência de política, cópia ou restauração nos arquivos/versionamento consultados. Banco é conectado por integração Neon indicada pelas variáveis Vercel, mas o plano e histórico de backup não foram inspecionados no console do provedor. | Acesso administrativo ao provedor para verificar plano, retenção/PITR e procedimento; fazer restauração controlada somente em base isolada e conferir integridade. | P0 |
| Concessões entre organizações | **NÃO IMPLEMENTADO** | `Project.organizationId`; `PartnerCompany` e `PartnerProject` no schema. `PartnerProject.name` é texto sem FK a `Project`; rotas `src/app/api/partners/*`. | Relação de concessão ao empreendimento real, beneficiário, permissões, validade, revogação e checagem no servidor. | P1 após P0 |
| Múltiplos vínculos | **NÃO IMPLEMENTADO** | `User.organizationId` e `User.teamId` são escalares; `Organization.users` e `Team.members` são relações 1:N; `Team` deriva contexto do líder. | Memberships explícitos por organização/equipe e papéis por vínculo; plano de transição/backfill compatível com campos antigos. | P1 |
| Auditoria administrativa | **NÃO IMPLEMENTADO** | Não há `AuditLog` ou equivalente no schema; nenhuma tabela/serviço de trilha durável encontrado. | Eventos imutáveis para operações sensíveis, contexto organizacional, ator, resultado e política de retenção; proteger contra edição por papéis comuns. | P1 |
| Administrador global | **PARCIALMENTE IMPLEMENTADO** | `getUserFromRequest` valida JWT e consulta usuário ativo; handlers administrativos verificam papel no servidor; `MASTER` é uma string em `User.role`. | Menor privilégio, reautenticação para atos sensíveis, trilha e controles de recuperação/elevação. Hoje é uma função global ampla. | P1 |
| MFA | **NÃO IMPLEMENTADO** | Não há modelo, biblioteca ou fluxo TOTP/WebAuthn/MFA. `JWT_SECRET` e sessão cookie não são MFA. | Escolher mecanismo compatível, enrollment, verificação, recuperação de dispositivo e transição sem bloquear contas existentes. | P1 |
| Storage privado | **PARCIALMENTE IMPLEMENTADO** | `Document.path` guarda `/uploads/...`; upload e logos/imagens gravam em `public/uploads`; `/api/assets/[filename]` confere referência e autorização, com rewrite em `proxy.ts`. `.env.example` do backend cita storage local/S3, mas não há adapter de objeto integrado a estes uploads web. | Storage persistente privado, validação consistente MIME/assinatura/tamanho em todos os uploads, URLs autorizadas e migração controlada sem mover arquivos reais nesta etapa. Filesystem Vercel não comprova durabilidade. | P1 antes de produção de documentos |
| Migrações | **PARCIALMENTE IMPLEMENTADO** | Há 3 diretórios de migration: base e unique de 29/08/2026 e reset de 05/12/2026. O CI valida schema e gera Prisma, não aplica migrations. Não há `migration_lock.toml` no diretório observado. | Estado aplicado remoto desconhecido; comparar schema/migrations com banco isolado; formalizar `migrate deploy`, baseline e rollback/backup. Não executar nesta etapa. | P0 antes de qualquer migração |
| Testes de integração | **NÃO IMPLEMENTADO** | 8 testes web são unitários; backend reporta 2 testes e o arquivo `backend/src/tests/authorization.test.ts` testa apenas `isMasterRole`. O CI provisiona Postgres/Redis, mas o teste observado não faz requests Prisma nem cenário multi-organização. | Testes ponta a ponta/API com pelo menos duas organizações, grants, expiração/revogação, documentos e usuários suspensos em banco descartável. | P1 antes de concessões |
| CI e Vercel | **PARCIALMENTE IMPLEMENTADO** | `.github/workflows/ci.yml` cobre pushes/PRs para `main`/`develop`, com testes, typecheck, lint, Prisma validate e builds; tem serviços Postgres/Redis mas sem testes que os usem. `deploy.yml` faz deploy Production em push à `main`. Vercel gera Preview para branch `codex`. | Branch de trabalho não é gatilho do GitHub Actions; proteger merge/main com checks. Separar Preview do DB. Validar CI remoto antes de produção. Build `next build` padrão usa Turbopack no Next 16 e falhou localmente por restrição Windows, embora Webpack build tenha passado. | P0 para homologação segura; P1 para release |

## 5. Detalhes de infraestrutura e riscos

### Ambiente Vercel e banco

A listagem não revelou os valores secretos. Ela mostrou `DATABASE_URL` e `DIRECT_URL` com target Production; `NOVALIS_DATABASE_URL` e outros nomes da integração Neon com targets Preview **e** Production. A implementação escolhe `DATABASE_URL` se existir, caso contrário usa `NOVALIS_DATABASE_URL`. Assim, Preview pode conectar ao alvo associado à integração; não há prova de que esse destino seja uma cópia de homologação. A possibilidade de `DATABASE_URL` e `NOVALIS_DATABASE_URL` apontarem para o mesmo banco em Production também não foi verificada.

A ausência de `JWT_SECRET` e `NEXT_PUBLIC_APP_URL` em Preview impede comprovar fluxo autenticado/recuperação de senha nesse ambiente. `RESEND_API_KEY` e `EMAIL_FROM` não apareceram na lista consultada; `/api/auth/forgot-password` devolve 503 quando não estão configurados. Por isso, o Preview atual não está demonstrado como ambiente de QA funcional.

### Backup

Não há prova no repositório nem no painel Vercel de que um backup foi restaurado. Variáveis de conexão não informam retenção nem RPO/RTO. Não foi feita consulta ao banco, ao console Neon ou ao conteúdo de backups. Toda migração estrutural permanece bloqueada até identificar um snapshot restaurável e testar cópia em projeto de homologação.

### Storage

A proteção `/uploads` da Etapa 05 controla a leitura por sessão/registro em runtime, mas os handlers continuam gravando no filesystem do deploy. O storage não é persistente garantido entre funções/deployments Vercel. Não há URL assinada nem provedor de objetos integrado nas rotas web auditadas. A futura seleção entre Blob, Supabase Storage, S3 e R2 depende de validar privacidade, compatibilidade de acesso, plano/custos e operação; custos não foram estimados nesta auditoria.

### Segurança e governança

- MFA, trilha administrativa durável e concessões formais não aparecem no modelo atual.
- Senhas usam bcrypt no fluxo inspecionado; tokens de sessão expiram em 8h e cookies são HttpOnly, `SameSite=Lax` e `Secure` em Production.
- O limitador das rotas de login/reset (`src/lib/rate-limit.ts`) é um `Map` em memória por processo. Em múltiplas funções/instâncias os contadores não são globais; não substitui rate limit compartilhado.
- Administração por `MASTER` continua baseada no papel em `User`, sem aprovação dupla nem registro de motivo.

## 6. Migrações e integridade

Não foi executado `migrate status`, `db push`, `migrate deploy`, seed ou qualquer conexão real. O estado da tabela `_prisma_migrations` é desconhecido. O schema Prisma passou `validate` com uma URL fictícia, que verifica sintaxe/modelo, não compatibilidade com o banco.

Antes de adotar memberships/grants/auditoria, a transição precisa manter `organizationId`/`teamId`, criar relações novas de forma aditiva, fazer backfill apenas em cópia de homologação e comparar contagens/integridade. Não se deve apagar os campos antigos nessa primeira migração. A migration de password reset também precisa ser conferida no banco isolado antes de considerar recuperação de senha operacional.

## 7. Reconciliando o que existe e o que falta

### Já implementado e validado localmente

- Controles iniciais de sessão e correções de escopo de CRM e administração da remediação `a01d10e`.
- Dados oficiais de estoque/enquadramento TAG nos testes unitários.
- Predicados de tenant e regras de equipe da Etapa 05; 5 testes novos e 3 testes de TAG passam.
- Gate de leitura de projeto/unidade, filtros de tenant em rotas revisadas e endpoint de assets autorizado.
- Build Webpack local, backend build e typechecks/lints relatados ou refeitos nesta auditoria.

### Implementado, mas falta validação operacional

- Recuperação de senha: schema/API/migration estão no código, mas migration, Resend e fluxo e-mail não foram validados em Preview isolado.
- Proteção de arquivos: requer runtime Vercel e arquivos reais em storage persistente; testes de integração de acesso/download ainda não existem.
- Novas regras multi-tenant: validam funções puras e compilação; não foram testadas com sessões/duas organizações em PostgreSQL.
- CI workflows: arquivos estão presentes, mas não foi observado run remoto dos commits locais; há execução de Preview Vercel só para commits antigos.

### Não implementado

- Banco de homologação comprovadamente isolado e restauração ensaiada.
- Grants de projeto com permissões granulares, expiração, suspensão, revogação e histórico.
- Múltiplas memberships por pessoa com papéis por vínculo.
- Audit log protegido e MFA real para `MASTER`.
- Armazenamento de objeto durável privado integrado aos uploads.
- Suíte de integração real multi-organização.

## 8. Riscos priorizados

1. **P0 — Exposição de produção por Preview:** Preview recebe `NOVALIS_DATABASE_URL` e a aplicação pode usá-la como fallback. A separação não pode ser comprovada sem verificar o destino pelo painel do provedor e criar/configurar banco de teste distinto.
2. **P0 — Migração sem restauração testada:** nenhuma prova de backup restaurável ou estado de migrations aplicado.
3. **P1 — Arquivos locais:** documentos em filesystem não têm garantia de persistência na Vercel; usuários podem perder upload ou falhar download entre invocações/deployments.
4. **P1 — Compartilhamento de parceiro sem modelo formal:** qualquer liberação por nome textual seria insegura; não habilitar estoque/preço por parceria até existir grant real.
5. **P1 — Governança de admin:** `MASTER` sem MFA nem trilha durável.
6. **P1 — Rate limit efêmero:** limitador por instância é insuficiente para autenticação distribuída.
7. **P2 — Discrepância de build local:** Turbopack/Windows falha por permissão de junction; Webpack passa com gravação autorizada. CI/ambiente Linux ainda deve confirmar a versão do build.
8. **P2 — Workflow de produção:** push/merge em `main` aciona deploy Vercel Production; ainda não existe regra de migração explicitamente encadeada. Não publicar o branch local direto para `main` sem gates e isolamento.

## 9. Plano seguro de execução

| Fase | Objetivo | Dependências | Módulos | Testes e critério de conclusão |
|---|---|---|---|---|
| 06.1 — Isolamento e recuperação | Criar/confirmar DB de staging separado, variáveis próprias e backup restaurável | Acesso ao Neon/Vercel; plano, permissões e política de backup | Vercel envs, projeto/banco Neon, CI, documentação de operação | Restaurar snapshot em projeto de teste; confirmar IDs/host distintos sem imprimir URLs; criar dados fictícios; autenticar em Preview sem atingir produção. |
| 06.2 — Identidade | Desenhar memberships e transição compatível | 06.1 e inventário de usuários/organizações anonimizados | `schema.prisma`, auth, users/admin/teams | Backfill ensaiado em cópia; invariantes e matriz de papel por vínculo; testes de isolamento por contexto. |
| 06.3 — Grants de empreendimento | Conceder acesso granular por projeto e beneficiário | 06.2 e autorização de domínio validada | Projetos, unidades, preços, documentos, parceiros, políticas | Owner concede; beneficiário enxerga só permissões válidas; expiração/revogação e suspensão bloqueiam requests; beneficiário não amplia grant. |
| 06.4 — Governança | Audit trail e MFA real para `MASTER` | Identidade estável; desenho de suporte/recuperação | auth/admin, AuditLog, recovery | MFA enrollment/recovery; eventos append-only e sem secrets; testes de autorização e acesso admin. |
| 06.5 — Storage | Migrar uploads para objeto privado persistente | Escolha de provedor/custo e 06.1 | handlers upload/assets/process, Document | Upload/download privado, MIME/tamanho, expiração, associação registro, exclusão/retention e teste sem dados reais. |
| 06.6 — Migrações e integração | Aplicar migrações aditivas em staging e validar cenários completos | 06.1–06.5 conforme mudanças | Prisma migrations e API | API + PostgreSQL descartável com A/B/C, cenários de acesso, backup/restore e rollback ensaiado; CI verde. |
| 06.7 — Publicação | Commit/push, Preview QA e Produção | Todas as verificações acima, aprovações e plano de rollback | GitHub, workflows, Vercel | Commit publicado no branch correto, Preview validado sem DB de produção, gate manual para main, deploy Production READY e smoke tests. |

## 10. Decisão técnica

### A. O que já temos?

Temos no checkout local correções do core, escopo inicial por organização, tabelão e regras oficiais do TAG, endpoint de assets com checagem de acesso, recuperação de senha preparada e uma base de CI/build. A Etapa 05 e a remediação passaram testes e verificações locais refeitas nesta auditoria. Build Webpack gerou as 80 rotas/páginas.

### B. O que ainda não temos?

Não temos Preview comprovadamente isolado da Produção; destino atual das URLs de banco não foi inspecionado. Não temos restauração de backup comprovada, migrations remotas verificadas, concessões entre organizações, múltiplos vínculos, audit log, MFA, storage persistente nem testes de integração de API/PostgreSQL. GitHub/Vercel não receberam os quatro commits locais.

### C. O que devemos fazer agora?

**Próxima atividade única: estabelecer homologação isolada com recuperação comprovável.** Primeiro confirmar no Neon qual banco cada variável de Vercel referencia e em que ambientes é injetada; depois criar ou designar um projeto/banco separado para Preview, configurar secrets próprios sem valores compartilhados com produção, e testar restauração de backup apenas nessa base. Não é seguro começar memberships/grants ou aplicar a migration de reset antes desse gate.

O acesso necessário é ao painel Neon/integração responsável pelo banco, incluindo identificação não secreta dos projetos/bases e política de backup/restauração. Se houver opção paga, comparar custo antes de provisionar. Valores de URL, senha ou tokens não precisam ser copiados para o chat.

## 11. Decisão de publicação e commits

A solicitação de publicar ao final está registrada. A Etapa 06.0 limita expressamente o trabalho a auditoria e planejamento e determina **sem commit, sem push, sem deploy**. Além disso, os quatro commits locais não foram enviados, a Produção está no SHA de agosto e o Preview ainda pode usar uma conexão integrada compartilhada. A publicação deve acontecer somente depois de corrigir o isolamento e passar os gates descritos; fazer push agora poderia expor dados de Produção a builds/runtimes de Preview.
