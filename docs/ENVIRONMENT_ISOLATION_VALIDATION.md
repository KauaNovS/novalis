# Isolamento dos ambientes NOVALIS

**Data:** 05/12/2026. **Estado:** não comprovado; nenhuma conexão ou escrita foi executada.

| Componente | Evidência disponível | Estado |
|---|---|---|
| Vercel web Production | `DATABASE_URL` manual, Production-only e Secret; destino não correlacionado | Bloqueado |
| Vercel web Preview | Código publicado usa fallback integrado `NOVALIS_DATABASE_URL`; projeto/branch não identificados | Bloqueado |
| Backend Production | Express e Prisma separados; hosting e URL efetiva desconhecidos | Bloqueado |
| Neon `neon-blue-kite/main` | Project `bitter-cake-78773510`, branch `br-nameless-base-aw803asj`; candidata, não comprovada | Não confirmada |
| Neon `novalis/production` | Project `fragrant-morning-31155214`, branch `br-nameless-star-ay0847bb`; consta arquivada na auditoria anterior | Não operacional até prova |

## Guards locais

Frontend e backend exigem URL explícita, ambiente, hostname esperado e hostname Production. O processo falha sem configuração completa e rejeita Preview com host Production. Esses guards reduzem erros, mas são comparações com valores configurados pelo operador; não verificam por si só Project ID, Branch ID ou credenciais de endpoint.

## Verificações ainda necessárias

1. Owner compara o hostname efetivo de `DATABASE_URL` localmente com o endpoint Neon e entrega apenas hostname + Project ID + Branch ID.
2. Confirmar variáveis Preview e shared environments sem revelar valores.
3. Mapear Preview para branch descartável não Production e remover fallback ambíguo após uma configuração comprovada.
4. Repetir mapeamento para backend, serviço e imagem ativos.
5. Testar em banco descartável, com prova positiva e negativa, sem credenciais Production.

Não criar banco/branch, mudar variáveis, executar SQL, rodar seed/migration ou publicar até essas evidências existirem.
