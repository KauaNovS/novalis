# Estado atual do NOVALIS

**Levantamento em:** 5 de dezembro de 2026  
**Repositório:** [`KauaNovS/novalis`](https://github.com/KauaNovS/novalis)  
**Checkout analisado:** `novalis-core-work`

## Resumo executivo

O NOVALIS tem uma aplicação Next.js com Prisma/PostgreSQL, módulos de catálogo imobiliário, CRM, documentos, parceiros e administração. O checkout contém correções locais recentes, porém elas ainda não estão no GitHub. O último deployment de produção observado pela integração da Vercel é de 29 de agosto de 2026, construído a partir da `main`; portanto, ele não inclui as alterações locais de dezembro. O estado real do banco remoto e os dados que nele existem permanecem não verificados.

## Git e GitHub

- Branch local: `codex/novalis-incorporadoras-ui`.
- HEAD: `c10e717 chore: stabilize core build and dependencies`.
- No retrato original deste relatório: `a01d10e` e `c10e717` (2 commits). Após o commit `fb7615b` de documentação, o checkout ficou 3 commits à frente de `origin/codex/novalis-incorporadoras-ui`.
- Upstream configurado: `origin/codex/novalis-incorporadoras-ui`.
- Checkout sem alterações locais ou arquivos não rastreados na inspeção.
- O checkout é shallow: o histórico completo não está disponível localmente.
- GitHub: repositório público, branch padrão `main`; branches encontradas: `main` e `codex/novalis-incorporadoras-ui`.
- SHA mais recente visto na `main` pelo histórico do GitHub: `b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd`.
- O commit local `c10e717` não está no GitHub; a consulta por ele não foi encontrada. A comparação exata das árvores ficou limitada pelo clone shallow.

## Publicação

- Projeto Vercel `novalis` encontrado e associado ao repositório GitHub.
- Há deployment de produção `READY` com SHA `b86380a...`, branch `main`, mensagem de 29/08/2026.
- Domínio de produção observado: `novalis-tau.vercel.app` (verificado na configuração do projeto).
- O preview mais recente visto anteriormente aponta para `codex/novalis-incorporadoras-ui`, commit `79ef70c`, e não inclui os dois commits locais atuais.
- A Vercel lista `DATABASE_URL` no destino production e variáveis `NOVALIS_*` em preview/production. Os valores não foram lidos.
- A existência das variáveis não prova conexão funcional, banco dedicado por ambiente, backup, conteúdo do banco ou aplicação de migrações.
- Não foi feito deploy nesta etapa.

## Banco de dados e migrações

- Schema local Prisma declara PostgreSQL.
- Há três diretórios de migração: `20260829_novalis_intelligence_base`, `20260829_novalis_intelligence_unique` e `20261205_password_reset_tokens`.
- A aplicação das migrações no banco remoto não foi consultada: não havia credencial local e não foi confirmada uma conexão segura de homologação.
- Não declarar schema remoto sincronizado até comparar `prisma migrate status` e tabela `_prisma_migrations` em ambiente identificado e autorizado.
- Não executar `db push`, seed, reset ou migração de produção sem backup verificado, plano de rollback e validação em homologação.

## Aplicação e dados

- Stack principal: Next.js 16, React 18, TypeScript, Prisma 5 e PostgreSQL; há uso de Three.js, Recharts, autenticação JWT e bcrypt.
- Foram encontrados 60 arquivos `page.tsx` e 55 rotas de API na inspeção anterior.
- Entidades Prisma incluem `User`, `Team`, `Organization`, `Project`, `Developer`, `Builder`, `PartnerCompany`, `PartnerProject`, `Tower`, `Unit`, `PriceHistory`, `StatusHistory`, `Document`, `Planta`, `Importacao` e `ImportEvidence`, além de entidades de CRM.
- Existem dados de demonstração explícitos no seed (`demo-org`, `admin@demo.com`, `broker@demo.com`, `cliente@demo.com`). Isso não confirma que os dados TAG vistos na interface sejam lidos do banco de produção.
- A tela de incorporadoras descreve cadastro demonstrativo limitado ao TAG Aclimação.
- As páginas de envio de documentos montavam `uploadedBy=admin@demo.com` antes de `fb7615b`; esse commit removeu o valor fixo e a API associa o documento à identidade autenticada.
- TAG oficial continua sendo a referência de negócio informada pelo usuário: 169 unidades no total e categorias 128 HIS-2, 24 R2V e 17 NR. Essa informação não foi reconciliada com o banco remoto nesta inspeção.

## Automação e qualidade

- O `package.json` principal define build (`prisma generate && next build`), lint, typecheck e teste unitário.
- A CI inclui testes, typecheck, lint, validação Prisma e build.
- O repositório tem mais de um workflow antigo e caminhos de `backend/` que precisam ser revisados para saber quais jobs são executáveis no layout atual.
- O relatório local de estabilização registra build/typecheck/testes aprovados no checkout daquela execução e 293 avisos de lint. Esses resultados precisam ser reexecutados no HEAD atual antes de publicar.

## Riscos e lacunas prioritárias

1. Produção está atrás do checkout local por vários meses e não contém as correções recentes.
2. Dois commits locais ainda não enviados e clone shallow dificultam auditoria de divergência histórica.
3. Estado do banco, backups e migrações remotas desconhecidos.
4. Seed e telas demonstrativas não estão suficientemente separados dos dados oficiais.
5. Necessário testar autorização no servidor por organização, projeto, equipe e recurso; esconder menus não é controle de acesso.
6. A tela de upload contém identificador demonstrativo, mesmo com a API fazendo override.
7. Autenticação, recuperação de senha, verificação de e-mail/telefone e segregação multiempresa precisam de mapa de fluxo e testes ponta a ponta.
8. Modelo 3D e espelho comercial exigem validação com material oficial; os dados da interface não podem ser apresentados como disponibilidade atual sem atualização de fonte e timestamp.
9. Revisão estática independente encontrou rotas autenticadas sem filtro de tenant em projetos, projeto por ID, unidades e equipes; equipe também pode aceitar vínculo de usuário sem validar organização. Login sozinho não protege dados entre empresas.
10. `User` concentra um único `organizationId` e `teamId`; isso não representa usuário com múltiplos vínculos. `Project` tem uma única organização e `PartnerProject` mantém nome de projeto textual separado do catálogo real.
11. Atualização administrativa de usuário aceita papel/organização/equipe do corpo da requisição e exige validação de compatibilidade e de permissão por escopo.
12. Arquivos enviados ficavam em `public/uploads`, permitindo leitura direta por URL; não havia endpoint de download que verificasse autorização. A etapa 05 criou reescrita protegida e consulta de vínculo antes de servir arquivos.

## Decisões imediatas

- Preservar os dois commits locais; não fazer reset/rebase destrutivo.
- Recuperar histórico completo e comparar `main`, branch remota e commits locais antes do push.
- Obter estado de homologação e confirmar backup/restauração antes de qualquer escrita no banco.
- Instrumentar a procedência e data de atualização de preço/estoque; separar “último dado importado” de “disponibilidade confirmada”.
- Definir organização, vínculo, cargo, perfil e permissão como conceitos distintos, com autorização aplicada na camada de serviço/API.
- Entregar primeiro diagnóstico, mapa de personas e arquitetura-alvo; depois executar fatias pequenas com CI e revisão de migração.
- Tratar como P0 a autorização cross-tenant nas rotas de leitura e a validação de vínculo de equipes; implementar depois de fechar um padrão compatível com catálogo compartilhado e regras de parceria.

