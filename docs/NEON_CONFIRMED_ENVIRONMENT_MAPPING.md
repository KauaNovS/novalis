# NOVALIS — mapa Neon por ambiente (Etapa 06.1-L1.2)

**Data:** 06/12/2026. **Estado:** integração identificada; conexão efetiva de Production ainda sem correlação.

| Ambiente | Projeto | Project ID | Branch | Branch ID | Hostname/endpoint | Resultado |
|---|---|---|---|---|---|---|
| Development | Desconhecido | Desconhecido | Desconhecida | Desconhecido | Desconhecido | Sem variável Vercel confirmada |
| Preview (`NOVALIS_DATABASE_URL`) | neon-blue-kite (store Neon Vercel) | `bitter-cake-78773510` | `main` (informado pelo Owner; deployment mapping não verificado) | `br-nameless-base-aw803asj` (informado pelo Owner) | `ep-ancient-math-awdxrgpn-pooler.c-12.us-east-1.aws.neon.tech` (informado pelo Owner) | Parcial; integração ligada a Preview |
| Production (`DATABASE_URL`) | Desconhecido | Desconhecido | Desconhecida | Desconhecido | Desconhecido | BLOQUEADO; variável manual tem precedência |
| Production (`NOVALIS_DATABASE_URL`) | neon-blue-kite (store Neon Vercel) | `bitter-cake-78773510` | `main` (informado pelo Owner) | `br-nameless-base-aw803asj` (informado pelo Owner) | `ep-ancient-math-awdxrgpn-pooler.c-12.us-east-1.aws.neon.tech` (informado pelo Owner) | Parcial; integração ligada a Production |
| Backend | Desconhecido | Desconhecido | Desconhecida | Desconhecido | Desconhecido | BLOQUEADO |

## Evidência e ressalvas

Vercel store `store_B8cdSmeeM2BrqaFa` confirmou recurso Neon `bitter-cake-78773510` e conexão ao projeto `novalis` com ambientes `preview` e `production`. Os dados de branch e host acima foram fornecidos pelo Owner após consulta direta ao console Neon; o MCP Neon desta sessão falha com `Unknown tool` e não permitiu revalidá-los.

O `DATABASE_URL` manual Production não está ligado por essa evidência ao store; seu destino permanece desconhecido. O backend separado também não foi identificado. Não considerar a igualdade entre Preview e Production comprovada até confirmar o branch de runtime e a URL efetiva da Production.

## Outro projeto histórico, não correlacionado

- `novalis` / `fragrant-morning-31155214`, branch `production` / `br-nameless-star-ay0847bb`; estado anterior reportado como arquivado.

O projeto antigo é referência histórica; não presumir que esteja operacional ou em uso.
