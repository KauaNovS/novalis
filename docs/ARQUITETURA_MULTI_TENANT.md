# Arquitetura multi-tenant

## Diretriz

O isolamento primário é por organização, aplicado em toda leitura e escrita no servidor. Projetos podem ter várias organizações responsáveis e uma relação de parceria para compartilhamento limitado. O usuário não escolhe livremente um `organizationId` e ganha acesso por enviá-lo na requisição.

## Modelo lógico proposto

- `Organization`: identidade empresarial, tipo, estado e dados cadastrais.
- `OrganizationMembership`: usuário, organização, estado do vínculo, cargo, equipe e datas.
- `ProjectOrganizationRole`: projeto, organização e papel (`INCORPORADORA`, `CONSTRUTORA`, `COMERCIALIZADORA` etc.).
- `PartnershipGrant`: organizações concedente/receptora, projeto ou conjunto de recursos, permissões, validade, estado e aprovador.
- `AuditEvent`: ator, organização/contexto, ação, recurso, resultado, timestamp, correlação e mudanças redigidas.
- Dados de CRM com `ownerOrganizationId` e atribuição explícita; não usar compartilhamento do catálogo como justificativa para compartilhar leads.

Os nomes são conceituais; antes de migrar, mapear para o schema Prisma existente para evitar tabelas redundantes.

## Estratégia de consultas

1. Resolver a organização ativa a partir dos vínculos autenticados do usuário.
2. Resolver escopo da ação e a permissão no servidor.
3. Incluir filtro de tenant na própria consulta (`where`), não filtrar depois de buscar.
4. Validar associação de projeto/unidade à organização ou parceria ativa.
5. Em mutações, derivar owner/tenant no servidor e rejeitar divergência enviada pelo cliente.
6. Cobrir listagem, detalhe, busca, exportação, upload, download e jobs assíncronos.

## Banco de dados

PostgreSQL/Prisma é o estado declarado no repositório. Row-Level Security pode fornecer defesa adicional, mas só deve ser adotado depois de provar como o pool define/limpa contexto por transação; contexto de sessão compartilhado pode vazar entre requisições. A camada de serviço continua obrigatória mesmo com RLS.

## Migração segura

- Mapear os tenants atuais e registros órfãos/ambíguos.
- Fazer backup restaurável e medir cardinalidade em homologação.
- Adicionar colunas/relacionamentos inicialmente opcionais; preencher e validar contagens.
- Introduzir índices e constraints depois do backfill.
- Tornar obrigatório gradualmente, monitorando violações.
- Manter migração reversível quando possível; não usar `db push --accept-data-loss` em produção.

## Estado aplicado na Etapa 05

Sem alteração estrutural, os filtros Prisma limitam `Project`/`Unit` à organização do usuário e tratam `MASTER` explicitamente. Fichas ativas sem vínculo de tenant oferecem somente dados descritivos de catálogo; preço, status de estoque, planta privada e documentos não entram nesse acesso. A relação atual de parceria não aponta para `Project`; portanto, corretores de organizações diferentes ainda não recebem acesso granular. Não relaxar o filtro com base apenas em `PartnerProject.name`.

## Testes mínimos

- Usuário da organização A não lê/edita/exporta documentos, clientes, unidades internas ou atividades de B.
- Parceria ativa permite apenas recursos e ações concedidos; expirada/revogada nega imediatamente.
- IDs válidos de outros tenants retornam negação uniforme sem revelar existência.
- Jobs, uploads, downloads e relatórios mantêm o tenant original.
- Transações concorrentes no pool não compartilham contexto de tenant.

