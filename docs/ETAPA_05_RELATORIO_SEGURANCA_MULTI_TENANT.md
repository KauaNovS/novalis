# Etapa 05 — relatório de segurança multi-tenant

**Data:** 5 de dezembro de 2026  
**Branch:** `codex/novalis-incorporadoras-ui`

## Estado inicial e divergências corrigidas

- O estado inicial real era `fb7615b`, com `a01d10e`, `c10e717` e `fb7615b` após o upstream local observado em `79ef70c`: três commits à frente.
- O número “dois commits” em `ESTADO_ATUAL_NOVALIS.md` retratava o momento anterior a `fb7615b`; atualizei o texto para explicitar a data do retrato.
- O e-mail fixo de upload foi retirado em `fb7615b`; a API grava `uploadedBy` com a identidade consultada da sessão.
- O build não havia sido validado em ambiente isolado. Nesta etapa, após obter permissão de gravação para artefatos locais, o build Webpack terminou com sucesso.
- O banco remoto e a homologação seguem não verificados. Não houve conexão, leitura de credencial, migração ou escrita no banco.
- O histórico continua shallow. Não fiz fetch que alterasse refs ou rebase/reset.

## Arquitetura anterior e riscos confirmados

O schema possui `User.organizationId`, `User.teamId` e `Project.organizationId` únicos; `Team` não guarda a organização. `PartnerCompany` tem autenticação própria e `PartnerProject` guarda nome textual, sem relação com o `Project` real. Não existe concessão tipada que permita compartilhar um projeto/unidades por organização parceira.

A varredura estática cobriu as 55 rotas `route.ts`. A revisão independente e a conferência das consultas localizaram estes riscos:

- Projetos, unidades e equipes eram retornados a qualquer pessoa autenticada.
- A rota de membros de equipe não comprovava que líder e alvo pertenciam à mesma organização; DELETE sem `userId` poderia remover o vínculo de um membro da equipe.
- Documentos eram salvos em `public/uploads` e seus caminhos podiam ser abertos diretamente, sem autorização do registro.
- Busca, dashboard e PDF incluíam dados de unidades/documentos sem isolamento consistente.
- Atualização administrativa de usuários não validava papel, organização e equipe em conjunto.
- Páginas de incorporadora/construtora incluíam projetos não publicados e campos empresariais que não precisavam ser públicos.
- Mutação de negociação aceitava `unitId` arbitrário.

## Arquitetura implementada sem mudança no schema

- `projectTenantWhere` e `unitTenantWhere` produzem filtros Prisma: papel `MASTER` tem escopo global; demais contas ficam na organização do usuário; conta sem organização recebe filtro vazio.
- O catálogo pode listar ficha **descritiva** de projeto `ACTIVE`. Para pessoa de outra organização, o endpoint detalhado retorna somente dados do catálogo e não inclui estoque, documentos ou unidades. O endpoint de unidade permanece restrito.
- Unidades, torres, documentos, busca, dashboard e exportação PDF usam escopo organizacional nas consultas.
- Acesso de escrita continua limitado à organização dona do projeto ou `MASTER`.
- Equipes são listadas somente ao líder/membro. Inclusão exige organização ativa correspondente e usa atualização condicional para reduzir janela de corrida; remoção exige membro explícito e organização correspondente.
- Admin de usuário valida lista de papéis, organização existente, formato das permissões e relação entre equipe e organização. Conta comum não altera seu próprio papel.
- Fichas públicas de incorporadora/construtora mostram somente cadastro ativo e campos comerciais; projetos exibidos devem estar ativos.
- `unitId` de negócio é validado contra acesso do usuário e uma unidade sem acesso é redigida da leitura.
- Todos os caminhos legados `/uploads/*` passam pelo `proxy.ts` e pela rota `/api/assets/[filename]`. A rota exige sessão, confirma referência no banco e autorização de documento/projeto/unidade; logos ativos e imagens de projeto ativo continuam sendo conteúdo de catálogo. Respostas são privadas, sem cache, com `nosniff`.
- O processamento de documento valida que o caminho registrado é um nome de arquivo simples sob `/uploads`, evitando traversal.
- O componente do espelho/tabela foi extraído de uma page Next.js para componente reutilizável. Isso removeu o erro de tipo encontrado no primeiro build.

## Matriz de acesso efetivamente aplicada nesta etapa

| Recurso | Conta comum | `MASTER` | Situação de parceria |
|---|---|---|---|
| Ficha descritiva `ACTIVE` | Leitura de catálogo | Leitura global | Catálogo público não concede preço/estoque |
| Projeto/unidades/torres | Organização proprietária | Global | Não implementada; falta relação no schema |
| Documentos do projeto | Organização proprietária | Global | Não implementada; ativos legados passam por checagem do projeto |
| Clientes, negócios e atividades | Registros atribuídos ao usuário | Conforme rotas globais existentes | Não são compartilhados automaticamente |
| Equipe | Própria equipe, quando líder/membro | Todas | Organização inferida do líder; schema não é muitos-para-muitos |
| Usuários, organizações e parceiros | Sem administração global | Administração atual | Trilha imutável ainda não existe |

## Rotas cobertas e exceções

Foram modificadas as rotas de projetos, unidades, torres, documentos/arquivos, busca, dashboard, PDF, equipes, administração de usuários, negociação e diretórios públicos de incorporadoras/construtoras. A autenticação segue no servidor via `getUserFromRequest`; a função consulta usuário ativo no banco, sem confiar em papel enviado pelo navegador.

Endpoints de login, cadastro, recuperação, logout, registro de parceiro e `debug-env` são deliberadamente públicos ou devolvem 404 sem revelar ambiente. Endpoints de CRM revisados já filtravam clientes/negócios/interações por usuário atribuído. Endpoints administrativos e de aprovação exigem `MASTER` verificado pelo banco.

## Limitações e riscos remanescentes

1. **Parceria real ainda não é concedida pelo sistema.** Não existe `ProjectAccessGrant`/relação equivalente ligando organização parceira ao projeto e categorias de dados. Por segurança, a parceria não foi simulada nem liberada por nome de projeto. Incorporar/criar imobiliária e corretor multi-organização depende de migração aditiva, backfill e homologação.
2. **Arquivo local não é armazenamento persistente de Vercel.** O handler existente ainda escreve em filesystem local e o projeto não tem integração Blob/storage confirmada. O novo proxy impede acesso estático sem autorização quando os arquivos existem, mas não prova persistência de novos uploads na Vercel. Antes de produção, configurar armazenamento privado durável e testar upload/download em Preview.
3. **Auditoria administrativa durável não existe no schema.** As mudanças globais ainda não gravam evento imutável e não há aprovação em duas pessoas.
4. **Sem teste de integração autorizado contra banco.** Testes desta etapa validam os predicados de escopo, não executam requests com duas organizações em PostgreSQL. O estado de backup, aplicação de migrations e URL de homologação continuam desconhecidos.
5. **MASTER permanece papel global amplo** vindo de `User.role`. O endpoint administrativo ainda não oferece MFA, trilha auditável ou motivo por operação.
6. **Organização múltipla e papéis por vínculo não cabem no schema atual.** Hoje cada usuário tem uma organização/equipe; líderes e equipes precisam ser normalizados em uma fase estrutural.
7. Produção continua no commit de agosto da `main`. Não fiz push nem deploy; enviar o branch pode disparar Preview com variável de banco compartilhada.

## Migrações e armazenamento

- Nenhuma migração criada/aplicada nesta etapa.
- Nenhum seed, `db push`, reset ou escrita remota.
- Não se adotou RLS: ainda não foi comprovado o fluxo de pool/transaction-local context nem o banco ambiente.
- Nenhuma dependência nova adicionada.

## Verificações

- `npm run test:unit`: 8/8 testes passaram (3 existentes de TAG + 5 de escopo/organização/equipe).
- `npm run typecheck`: passou.
- `npx prisma validate`: passou com URL local fictícia somente para validação; sem conectar ao PostgreSQL.
- `npm run lint -- --quiet`: passou sem erros. O lint completo registra 292 avisos de qualidade preexistentes/fora desta fatia.
- `npx next build --webpack`: compilou, validou tipos, gerou 80 páginas e terminou com sucesso. Aviso atual: Next 16.5 recomenda React 19 antes de Next 17; projeto permanece em React 18.
- `npm audit` não foi repetido nesta etapa, pois nenhuma dependência foi alterada; auditoria anterior dos dois manifests registrou zero vulnerabilidades.
- Não houve deployment ou teste de API ponta a ponta com sessão/banco.

## Próximo passo obrigatório

Antes de abrir acesso a unidades para parceiros, provisionar homologação isolada com backup restaurável, adicionar relação de concessões projeto-organização-permissão-expiração, criar trilha de auditoria e integrar armazenamento privado durável. Em seguida executar testes de integração em duas organizações e somente então publicar Preview sem dados reais.

