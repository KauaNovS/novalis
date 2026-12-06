# NOVALIS — Acesso e CRM corporativo

## Princípios de acesso

- A conta pessoal é única; os acessos empresariais vêm de vínculos aprovados em `OrganizationMembership`.
- O usuário pode pertencer a mais de uma imobiliária. A equipe e o catálogo são limitados ao vínculo, ao projeto e à concessão vigentes.
- Papéis globais da sessão não substituem o papel aprovado na organização.
- Clientes só recebem ficha pública: nome, imagens de divulgação, tipologias, faixa de área, localização resumida e entrega prevista.
- Estoque, unidade, preço e material interno só são liberados por vínculo do projeto ou concessão aprovada pela incorporadora.
- BDR é convidado pela imobiliária, não solicita parceria por conta própria e só pode ser membro de organização `AGENCY`.
- Toda concessão de projeto deve apontar para exatamente um beneficiário: pessoa corretora autônoma ou imobiliária.
- As equipes pertencem a uma imobiliária; a associação muitos-para-muitos permite um corretor em mais de uma equipe e organização sem trocar seu vínculo pessoal legado.

## Matriz de papéis

| Pessoa / papel | Acesso inicial | Ações reservadas |
| --- | --- | --- |
| Cliente | Catálogo público | Não consulta espelho, preços comerciais, documentos ou CRM corporativo. |
| Corretor autônomo | Catálogo público | Com CRECI verificado, pode pedir parceria direta; após aprovação, recebe somente as permissões concedidas. CRM pessoal permanece separado da imobiliária. |
| Corretor de imobiliária | Catálogo aprovado da imobiliária/projeto e dados do seu escopo de vendas | Pode pedir parceria em nome de uma imobiliária aprovada; CRECI deve estar verificado. Sem edição de estoque ou preço. |
| BDR | Empreendimentos e dados atribuídos pela imobiliária | Criado por OWNER/ADMIN da `AGENCY`, participa de equipe e não pede parceria nem edita estoque/preço. |
| Gerente de vendas | Operação de vendas e equipe que lidera | Pode criar e gerir o próprio time na imobiliária; não altera estoque ou preço do incorporador. |
| OWNER / ADMIN da imobiliária | Administração, membros, equipes, permissões de CRM, financeiro e jurídico interno | Pode convidar membros e solicitar parcerias; não ganha acesso aos documentos da incorporadora sem concessão. |
| Gerente de parceria | Projetos e pedidos de parceria da incorporadora | Decide pedidos, concede ou revoga acesso e publica materiais no escopo da organização. |
| Gerente de projeto | Dados e documentos do projeto da incorporadora/construtora | Gestão de projeto e publicação documental; não recebe edição de preço/estoque implicitamente. |
| Editor de estoque | Espelho de unidades e disponibilidade do projeto | Atualiza inventário; o serviço registra histórico de situação. |
| Editor de preços | Tabela de preços do projeto | Atualiza preços separadamente do estoque; o serviço registra histórico de valores. |
| Jurídico / Financeiro | Área interna correspondente da própria organização | Somente documentação jurídica/financeira da organização; sem visibilidade cruzada entre empresas. |
| Construtora | Projetos e documentos técnicos autorizados | Escopo técnico/documental. Catálogo comercial e CRM de clientes não são concedidos por padrão. |
| MASTER | Acesso administrativo global | Exceção operacional com auditoria e controles reforçados. |

## Solicitação de parceria

1. Corretor com CRECI verificado ou membro elegível de uma imobiliária aprovada seleciona um empreendimento de uma incorporadora aprovada.
2. O pedido guarda a pessoa solicitante, a imobiliária opcional, o empreendimento, a mensagem e a lista explícita de permissões solicitadas.
3. OWNER, ADMIN ou PARTNERSHIP_MANAGER da incorporadora aprova ou recusa.
4. A aprovação cria uma concessão por empreendimento, sem conceder acesso a outros projetos da incorporadora.
5. A concessão pode ser revogada e ter validade encerrada. A API confere o vínculo e o estado em cada consulta.

Permissões que podem ser solicitadas na primeira versão: `catalog.read`, `inventory.read`, `pricing.read` e `documents.read`. Edição de preço, disponibilidade, projeto e publicação de documento permanece interna à incorporadora.

## Documentos de projeto

Categorias disponíveis na primeira versão: memorial descritivo, tabela de preços, espelho de vendas, implantação, planta, jurídico, áreas comuns e outros. O upload é privado, limitado a 25 MB, e aceita PDF, Excel, CSV e imagens. Cada registro tem categoria, estado de revisão, versão e SHA-256. A rota de download valida novamente o acesso ao projeto; não envia ao cliente um link público do Blob.

Estados previstos: `PENDING` para revisão interna e `PUBLISHED` para material aprovado. A primeira entrega armazena e protege os documentos; extração automática de dados, conferência contra o memorial e publicação versionada serão a fase seguinte. Não se deve editar diretamente um arquivo oficial: versões publicadas devem permanecer preservadas.

## Limites da entrega atual

- Ainda não existe isolamento por organização nos modelos `Client`, `Deal` e `Activity`. Por isso, o CRM corporativo de leads e negócios não deve ser habilitado para outras imobiliárias antes de adicionar o escopo de tenant, migrar os registros existentes e validar cada API.
- A primeira entrega cria a fundação das permissões, equipes da imobiliária, pedidos de parceria e armazenamento privado de documentos.
- Módulos de contas a pagar/receber, comissão, faturamento, contratos, assinatura e aprovação jurídica ainda não foram implementados. A matriz reserva papéis; regras contábeis, fiscais e jurídicas exigem especificação funcional antes de armazenar/alterar registros reais.
- A edição nativa de planilha, importação com prévia e comparação de versões, edição visual do espelho e aprovação de alteração ainda são fases posteriores.

## Próximas fases

1. Corrigir o catálogo dinâmico para mapear incorporadoras/construtoras e empreendimentos em organizações verificadas.
2. Criar área de administração de organizações, membros, convites e times; incluir gerente de vendas e BDR.
3. Adicionar `organizationId`/escopo de atribuição a CRM e negócios com migração auditada, sem compartilhar clientes entre empresas.
4. Construir área de projeto para documentos, revisão, versões, importação de PDF/Excel e confirmação de dados oficiais.
5. Construir espelho interativo com edição por campo, prévia e histórico; preço e disponibilidade com permissões separadas.
6. Implementar CRM de vendas, comissão, financeiro e jurídico apenas após modelar fluxos e retenção.
7. Criar testes ponta a ponta de isolamento entre duas imobiliárias, corretor multi-imobiliária, corretor autônomo, BDR e cliente.
