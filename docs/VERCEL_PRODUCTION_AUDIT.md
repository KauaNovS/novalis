# NOVALIS — auditoria Vercel / Production (Etapa 06.1-H)

**Projeto:** `novalis` (`prj_Nw2I5Wc8u5UVPBrihqESpIEZtFuV`). **Modo:** leitura sem descriptografar segredos.

## Deployments

| Ambiente | Branch | SHA | Evidência |
|---|---|---|---|
| Production | `main` | `b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd` | READY |
| Preview mais recente | `codex/novalis-incorporadoras-ui` | `79ef70cdbbb94b4fd6529d13145ac75dae067af6` | READY |
| Worktree local | `codex/novalis-incorporadoras-ui` | `d98f98a48b79d0ca58a8ef4fb256443bd8d9b6e5` | Não é SHA Preview confirmada |

## Variáveis e integração

- `DATABASE_URL`: Production-only, Secret/Sensitive, cadastro manual de 29/08/2026 por Kaua. Consulta `decrypted=false`; host não comprovado.
- `DIRECT_URL`: Production-only no inventário. Schema raiz não declara `directUrl`; uso não demonstrado.
- Variáveis Neon `NOVALIS_*`: escopo Preview e Production. Não demonstram igualdade/vínculo com a variável manual.
- Marcadores `NOVALIS_DATABASE_ENVIRONMENT`, `NOVALIS_DATABASE_EXPECTED_HOST`, `NOVALIS_PRODUCTION_DATABASE_HOST` não aparecem no inventário project-scoped consultado.
- Inventário de variáveis compartilhadas não está disponível no conector utilizado; estado desconhecido.

## Backend e conclusão

Workflow publica a aplicação raiz na Vercel e builda/pusha imagem backend para GHCR. Hospedagem e variáveis do backend não comprovadas. `/health` não identifica o banco.

Vercel comprova projeto e deployments, não o destino da variável secreta. Não alterar variável, integração ou deployment antes do Gate 0. A SHA no relatório 06.1-G foi corrigida para `79ef70c...`.

Consulte [relatório consolidado](ETAPA_06_1H_DISCOVERY_REPORT.md).

