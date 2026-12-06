# NOVALIS — ações administrativas do Owner (Etapa 06.1-L1)

Informe somente identificadores não sensíveis. Não envie URLs completas, usuários, senhas, tokens, arquivos `.env`, screenshots com valores secretos ou logs de conexão.

## Vercel → Neon

No painel Vercel, abra cada variável em modo de configuração sem revelar/copy value; compare o destino localmente com o Neon Console e reporte:

- `DATABASE_URL` Production: hostname, Neon Project ID, Branch ID.
- `DIRECT_URL` Production: hostname, Project ID, Branch ID e se é endpoint direto/pooler.
- `NOVALIS_DATABASE_URL` Preview: hostname e IDs do projeto/branch que a integração seleciona para Preview.
- `NOVALIS_DATABASE_URL` Production: hostname e IDs selecionados para Production.
- Banco Development usado localmente: hostname e IDs.

Também confira no Vercel: Production Branch, auto-deploy Git, Build Command, Root Directory e se existem shared environment variables que não aparecem no inventário do projeto. Reporte somente nomes das variáveis e seus escopos; não seus valores.

## Backend externo

Informe o provedor e o nome do serviço, ambiente, tag/digest da imagem em execução, SHA de origem e Project ID/Branch ID Neon. Não envie secrets do serviço.

## Como achar hostname com segurança

No console Neon, selecione o projeto/branch e use a área Connect para comparar visualmente o hostname com o destino cadastrado no provedor. Não cole a connection string no chat nem revele o valor secret da Vercel. Se o painel só permitir escrever o secret e não der hostname, peça ao Owner que consultou a variável confirmar a comparação e retornar apenas hostname e IDs.
