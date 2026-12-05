# Matriz inicial de permissões NOVALIS

Legenda: **próprio** = atribuído ao usuário; **equipe** = equipe autorizada; **org** = organização; **parceria** = concessão vigente; **global** = operação da plataforma com trilha de auditoria. Esta matriz é um ponto de partida, não uma autorização para expor todos os dados.

| Capacidade | Incorporadora | Construtora | Imobiliária | Corretor vinculado | Autônomo | Gerente de parcerias | SDR | Admin global |
|---|---|---|---|---|---|---|---|---|
| Consultar catálogo público/compartilhado | parceria | parceria | parceria | parceria | parceria | org/parceria | parceria | global |
| Gerenciar empreendimento próprio | org | papel no projeto | — | — | — | — | — | global auditado |
| Atualizar preço/estoque | org | — | — | — | — | conforme concessão | — | suporte auditado |
| Consultar marcos/documentos da obra | parceria | org | parceria | parceria | parceria | parceria | — | global auditado |
| Gerenciar usuários e equipes | org | org | org | — | — | escopo delegado | — | global auditado |
| Consultar clientes/leads | — | — | equipe/org | atribuído/equipe | próprio | apenas contexto de parceria aprovado | atribuído/equipe | acesso excepcional auditado |
| Gerenciar parceria | aprovar concedente | — | solicitar/gerir receptora | solicitar conforme regra | solicitar | org concedido | — | global auditado |
| Publicar oferta/material | org | material técnico próprio | material autorizado | — | — | segundo escopo | — | global auditado |
| Suspender conta/organização | — | — | — | — | — | — | — | global + MFA + justificativa |
| Alterar plano/configuração global | — | — | — | — | — | — | — | global + dupla confirmação |
| Ler trilha administrativa global | — | — | — | — | — | escopo delegado | — | global |

## Critérios para fechar a matriz

- Decidir se cada acesso é leitura, edição, aprovação, publicação, exportação ou exclusão.
- Diferenciar cliente próprio, atribuído à equipe e compartilhado em negociação.
- Definir expiração e revogação da parceria, inclusive comportamento para sessões abertas.
- Definir dados sensíveis e quem pode exportá-los.
- Converter cada célula em policy testável e casos de autorização/negação.

