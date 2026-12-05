# Plano de implementação do NOVALIS

## Etapa 0 — Estado e proteção (em andamento)

- [x] Inventário local, branches, commits, stack, schema e rotas principais.
- [x] Conferir deployment Production e nomes/destinos de variáveis sem ler segredos.
- [x] Registrar lacunas do banco e diferenças entre local, GitHub e Vercel.
- [ ] Recuperar histórico Git completo e comparar árvore da `main` com a branch atual.
- [ ] Confirmar homologação, backup restaurável e estado das migrações remotas.

## Etapa 1 — Produto e domínio

- [x] Mapa inicial de personas e limites.
- [x] Arquitetura inicial IAM/multi-tenant e matriz de acesso.
- [ ] Validar jornadas de cadastro e operações com usuário real.
- [ ] Aprovar vocabulário de organização, vínculo, perfil, cargo e parceria.
- [ ] Definir fonte de verdade e expiração para preço/estoque/documentos TAG.

## Etapa 2 — Segurança e domínio técnico

- [ ] Desenhar policies e testes negativos de isolamento por organização/recurso.
- [ ] Corrigir `uploadedBy` demonstrativo na UI e verificar todas as rotas de upload/download.
- [ ] Analisar recuperação de senha, verificação de e-mail/telefone, rate limits e logs.
- [ ] Revisar workflows duplicados/legados e tornar CI coerente com o layout atual.
- [ ] Definir auditoria administrativa e eventos de publicação/importação.

## Etapa 3 — Migração incremental

- [ ] Propor migrações aditivas e compatíveis com dados existentes.
- [ ] Testar em cópia/homologação e medir diferenças/órfãos.
- [ ] Validar backup e restauração, plano de reversão e observabilidade.
- [ ] Aplicar com rollout gradual; sem `db push --accept-data-loss` em produção.

## Etapa 4 — Experiências e catálogo

- [ ] Começar pelo fluxo central: incorporadora → empreendimento → torre → unidade → preço/disponibilidade.
- [ ] Importar e revisar materiais oficiais com evidência, versão e histórico.
- [ ] Construir busca e filtros responsivos por critérios de unidade.
- [ ] Separar dashboards por persona e entregar drill-down para registros fonte.
- [ ] Integrar espelho, tabela e visualizador 3D à unidade e à evidência correspondente.

## Etapa 5 — Console global

- [ ] Organizações, usuários/vínculos, aprovações, parcerias e auditoria.
- [ ] Operações privilegiadas com MFA, justificativa, confirmação e trilha.
- [ ] Saúde técnica sem segredos e métricas agregadas.

## Critérios de saída de cada etapa

- Build, typecheck, lint e testes aplicáveis aprovados.
- Policies testadas para permitido, negado, tenant cruzado, parceria expirada/revogada.
- Migração revisada e ensaiada com cópia restaurável antes de produção.
- Preview revisado por fluxo crítico; deployment monitorado e reversível.
- Documentação atualizada com decisão, evidência e pendências explícitas.

## Ordem recomendada

1. Completar inventário do Git e ambiente de dados.
2. Fechar invariantes de autorização e procedência do catálogo.
3. Corrigir segurança das rotas e CI.
4. Entregar uma fatia funcional do catálogo multiempresa com filtros e estoque confiável.
5. Consolidar a experiência por persona e Console Global.

