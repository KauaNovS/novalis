# NOVALIS — auditoria de isolamento de ambientes

**Data de referência:** 05/12/2026. Sem conexão SQL e sem escrita.

| Origem → destino | Risco | Evidência | Estado |
|---|---|---|---|
| Preview → Production | Alto | `NOVALIS_DATABASE_URL` integrada é disponibilizada em Preview e Production; código `main` tem fallback em Preview; endpoints não mapeados | Possível, não comprovado |
| Development → Production | Médio/alto | Banco local/Development não identificado; guards locais recusam configuração incompleta, mas não há config externa comprovada | Desconhecido |
| Backend → Production | Alto | Backend possui Prisma separado; serviço e URL efetiva desconhecidos | Desconhecido |
| Backend → Preview | Médio/alto | Runtime e variáveis backend desconhecidos | Desconhecido |
| Production → Preview | Alto | As variáveis integradas compartilham escopo, porém nenhuma relação de conexão bidirecional ou branch foi revelada | Desconhecido |

## Controles conhecidos

- Branch local exige URL explícita e compara host com marcadores de ambiente.
- Não há prova de que tais marcadores estejam configurados nos ambientes Vercel; não aparecem no inventário project-scoped e o escopo compartilhado não foi consultado.
- O deployment Preview atual é código anterior à guarda local e usa fallback da integração conforme investigação anterior.
- Não houve teste de rede ou SQL; nenhuma conexão cruzada foi demonstrada.

## Decisão

Classificar isolamento geral como **não comprovado**. Isso não é evidência de incidente nem prova de Preview conectado a Production. Suspender migration/seed/escrita em ambientes sem destino confirmado; confirmar host + project/branch IDs com Owner e fazer testes apenas em banco Preview isolado depois da confirmação.
