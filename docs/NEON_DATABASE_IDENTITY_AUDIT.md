# NOVALIS — auditoria de identidade Neon/PostgreSQL (Etapa 06.1-H)

**Escopo:** metadados administrativos disponíveis; sem escrita ou query. **Resultado:** dois projetos identificados, nenhum ligado à variável efetiva de Production.

| Projeto | Project ID | Branch | Branch ID | Observação | Associação Production |
|---|---|---|---|---|---|
| `neon-blue-kite` | `bitter-cake-78773510` | `main` | `br-nameless-base-aw803asj` | Default/primary, selo Production e endpoint no painel | **Não comprovada** |
| `novalis` | `fragrant-morning-31155214` | `production` | `br-nameless-star-ay0847bb` | Consulta anterior indicou projeto/branch arquivado | **Não comprovada** |

## Limites

- Endpoint do Connect identifica a branch selecionada no painel, não a URL do Prisma.
- Selo Production no Neon não prova destino configurado na Vercel.
- Variáveis `NOVALIS_*` não provam que a URL manual tenha o mesmo destino.
- Host da variável não foi revelado; nenhuma proteção foi contornada.
- Não foram feitas queries, alterações de branch, restauração ou operações de recursos.

## Como confirmar

Administrador autorizado compara localmente o hostname da variável e informa apenas hostname e IDs de projeto/branch. Se for endpoint pooled, mapear endpoint base usando metadados Neon. Não compartilhar URL, usuário, senha ou token.

**Gate 0:** BLOQUEADO. Consulte [relatório consolidado](ETAPA_06_1H_DISCOVERY_REPORT.md).

