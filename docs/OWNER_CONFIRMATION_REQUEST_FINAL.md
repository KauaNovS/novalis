# NOVALIS — confirmações ainda necessárias do Owner

Envie somente identificadores não secretos. **Não envie** URL completa, usuário, senha, token, arquivo `.env` ou captura que revele secrets.

## Vercel ↔ Neon

No painel, compare localmente o destino das variáveis e informe:

| Ambiente/variável | Informe somente |
|---|---|
| Production `DATABASE_URL` | Hostname, Neon Project ID, Branch ID |
| Production `DIRECT_URL` (se usada) | Hostname, Project ID, Branch ID e pooled/direct |
| Preview `NOVALIS_DATABASE_URL` ou equivalente | Hostname, Project ID, Branch ID |
| Production variável integrada `NOVALIS_*` | Hostname, Project ID, Branch ID |
| Development local | Hostname, Project ID, Branch ID |

Confirme também no painel: Production Branch, Root Directory, Build Command, Git Integration/auto-deploy e existência de shared variables (somente nomes e escopos).

## Runtime do backend

Informe provedor e nome do serviço, ambiente, commit em execução, imagem/tag ou digest e Project ID/Branch ID Neon. Não envie variáveis secretas.

Se o painel não permitir comparar o destino sem expor o valor secreto, peça ao administrador autorizado que faça essa comparação localmente e retorne apenas os identificadores acima. Não tente contornar a proteção do secret.
