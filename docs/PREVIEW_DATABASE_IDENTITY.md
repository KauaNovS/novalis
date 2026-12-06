# Identidade do banco Preview

**Data:** 05/12/2026. **Resultado:** NÃO COMPROVADO.

Deployment Preview READY mais recente: branch codex/novalis-incorporadoras-ui, SHA 79ef70cdbbb94b4fd6529d13145ac75dae067af6, em 04/12/2026.

O inventário sem valores mostra DATABASE_URL somente em Production. NOVALIS_DATABASE_URL, fornecida pela integração Neon, cobre Preview e Production. O código publicado seleciona esse fallback em Preview. Fonte selecionada confirmada; endpoint e branch efetivos não.

Não é possível inferir se há criação dinâmica de branch isolada ou uso de endpoint compartilhado. Até comprovar, não executar seed, migration nem gravação sensível em Preview. Owner deve mapear localmente NOVALIS_PGHOST e a configuração Neon a project/branch sem compartilhar credenciais.

