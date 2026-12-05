# Mapa de personas do NOVALIS

## Princípios de produto

- A pessoa é uma identidade; a empresa é uma organização; o vínculo conecta a pessoa à organização; o cargo descreve função operacional; o perfil agrupa uma experiência; a permissão autoriza uma ação dentro de um escopo.
- Uma mesma pessoa pode ter vínculos diferentes em organizações diferentes. A experiência e o contexto ativo devem deixar isso claro.
- O catálogo pode ser compartilhado por parceria, mas CRM, clientes, documentos internos e negociações só podem ser compartilhados por concessão explícita e escopo definido.
- A interface acompanha a tarefa principal da persona, sem fazer o papel da autorização de servidor.

## Personas e necessidades

| Persona | Trabalho principal | Início recomendado | Limites importantes |
|---|---|---|---|
| Incorporadora | Cadastrar portfólio, empreendimentos, unidades, preço, estoque, materiais e canais de venda | Visão do portfólio, atualização pendente, estoque e desempenho | Acessa apenas sua organização e projetos próprios/compartilhados |
| Construtora | Acompanhar obra, marcos, documentos técnicos e previsão de entrega | Obras, marcos, alertas e documentos | Sem acesso automático a clientes ou negociações |
| Imobiliária | Coordenar equipe, carteira, oportunidades e parcerias | Operação da equipe e pipeline | Escopo limitado à imobiliária e aos projetos liberados |
| Corretor vinculado | Atender carteira, consultar projetos liberados e acompanhar negociações | Carteira, tarefas e busca de unidades | Acesso a clientes conforme atribuição/equipe; dados da incorporadora conforme parceria |
| Corretor autônomo | Manter carteira própria e encontrar estoque com permissão de parceria | Busca do catálogo e carteira pessoal | Não herda dados de imobiliária; parcerias precisam estar ativas |
| Gerente de parcerias | Aprovar e acompanhar imobiliárias/corretores e acesso a projetos | Solicitações, parceiros e validade dos acessos | Permissões de parceria limitadas a organizações/projetos específicos |
| SDR | Prospectar, qualificar e encaminhar contatos | Fila de leads, cadência e próximos passos | Dados pessoais mínimos necessários; visibilidade segundo equipe e atribuição |
| Administrador global | Operar e proteger a plataforma, apoiar contas e auditar mudanças | Saúde da plataforma, organizações, usuários e auditoria | Console isolado, privilégios mínimos, MFA e registro de ações sensíveis |

## Jornadas que precisam ser desenhadas

1. Cadastro de organização por tipo, validação e aprovação.
2. Convite/entrada de usuário e vínculo a organização, equipe e cargo.
3. Verificação de e-mail e telefone, recuperação e mudança de credenciais.
4. Criação e publicação de empreendimento, aprovação de materiais e associação de incorporadora/construtora.
5. Importação versionada de tabela de preços e espelho de vendas, com revisão e publicação.
6. Pedido, concessão, expiração e revogação de parceria.
7. Busca de unidade por filtros e atendimento do lead até a negociação.
8. Suporte administrativo global com impersonação controlada, consentimento, motivo e trilha de auditoria.

## Hipóteses a validar com uso real

- Incorporadoras precisam de fluxo de importação e revisão mais frequente que de um dashboard genérico.
- Corretores precisam comparar estoque entre projetos sem expor dados de clientes entre organizações.
- O mesmo empreendimento pode envolver incorporadora, construtora e comercializadora; papéis empresariais devem ser relações tipadas, não um único campo de empresa.
- “Disponível” precisa ter fonte, data de observação e política de expiração. Sem confirmação recente, a UI deve sinalizar dado desatualizado.

