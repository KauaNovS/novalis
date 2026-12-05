# Etapa 05 — estado inicial

**Data do retrato:** 5 de dezembro de 2026  
**Branch:** `codex/novalis-incorporadoras-ui`

## Git: reconciliação dos registros

- HEAD real antes da etapa 05: `fb7615b docs: establish Novalis evolution baseline`.
- Sequência preservada: `a01d10e` → `c10e717` → `fb7615b`.
- `79ef70c` é o upstream local (`origin/codex/novalis-incorporadoras-ui`) observado no clone shallow.
- Portanto, há **três commits locais à frente desse upstream** neste retrato: `a01d10e`, `c10e717` e `fb7615b`.
- O relatório inicial foi escrito antes de `fb7615b` e registrava corretamente dois commits à frente naquele momento. O relatório de evolução registrou o commit posterior. Não há conflito no histórico, mas faltava uma atualização temporal explícita no documento de estado.
- O checkout estava limpo ao iniciar esta etapa. O clone é shallow; não foi feito reset/rebase. A comparação completa com o branch remoto não está disponível neste checkout.
- GitHub: branch padrão `main`; SHA mais recente observado `b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd`. Esse é um branch separado do upstream de trabalho e não foi comparado por árvore completa.

## Upload

O commit `fb7615b` removeu `uploadedBy=admin@demo.com` dos dois formulários. O endpoint de upload obtém o usuário autenticado e grava `uploadedBy: user.id`. Assim, a observação antiga em `ESTADO_ATUAL_NOVALIS.md` descreve o estado anterior à correção; neste HEAD a identidade demonstrativa não aparece nos formulários.

## Build e validações anteriores

- Testes unitários: passaram (3 casos de dados do TAG).
- Typecheck: passou.
- `prisma validate`: passou com URL local fictícia, sem conexão com banco.
- Lint: passou, com 293 avisos.
- Build com Turbopack foi bloqueado por `Acesso negado` ao criar junction Prisma no Windows.
- Build com Webpack foi bloqueado por `EPERM` ao criar saída sob `.next`.
- Logo, não há build completo validado no HEAD `fb7615b` neste ambiente.

## Banco

- PostgreSQL via Prisma é a configuração declarada no schema.
- Existem as migrações listadas em `ESTADO_ATUAL_NOVALIS.md`; seu estado de aplicação remoto permanece desconhecido.
- Há `DATABASE_URL` cadastrado nos ambientes Vercel, mas o destino, a conectividade, a separação Preview/Production e a restauração de backup não foram comprovados.
- Nenhuma migração, seed, `db push` ou escrita remota foi executada.

## Schema e falhas já confirmadas

- `User` possui apenas um `organizationId` e um `teamId`.
- `Team` não tem `organizationId`; organização é inferida pelo líder e pelos membros.
- `Project` pertence a uma organização única.
- `PartnerCompany`/`PartnerProject` usam cadastro separado e o projeto-parceiro não referencia o `Project` de catálogo. Ainda não há concessão relacional para compartilhar preço/estoque/documentos com escopo.
- Revisão estática independente identificou consultas amplas em projetos, unidades e equipes; adição de membro não verificava organização; atualização administrativa aceitava mudanças de papel e vínculo sem validar consistência.
- A rota de exportação PDF pode exportar unidades sem escopo organizacional. A busca também precisa restringir unidades e documentos.

## Decisão segura para esta etapa

Aplicar correções que funcionem com o schema atual e acrescentar testes de políticas sem conexão a produção. O catálogo ativo poderá expor apenas dados descritivos públicos; estoque/unidades, documentos internos e mutações ficam restritos à organização proprietária ou ao administrador global. Como o banco de homologação e a restauração não foram confirmados, a concessão granular entre organizações não será simulada nem gravada em produção: fica como limitação até existir relação de parceria vinculada ao empreendimento e ambiente seguro para migração.

