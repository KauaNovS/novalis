# NOVALIS — matriz de testes de isolamento (Etapa 06.1-H)

**Nenhum teste foi executado** nesta etapa de descoberta/preservação.

## Cobertura encontrada

- `tests/database-environment.test.mjs` contém casos unitários com URLs sintéticas: ambiente explícito, recusa do host Production em Preview, divergência `VERCEL_ENV`, configuração incompleta e ausência de fallback.
- Esses casos não identificam endpoints reais.
- CI usa valores locais sintéticos; não comprova Production.
- Não foi localizada evidência de teste de inicialização backend com configuração inválida nem identidade Neon por ambiente.

## Matriz para validação futura

| Caso | Esperado | Evidência exigida |
|---|---|---|
| Development com host esperado | Aceitar | Teste unitário e DB descartável |
| Preview com DB Preview | Aceitar apenas endpoint/branch Preview | Configuração e identidade verificadas |
| Preview apontando para host Production | Bloquear antes de criar cliente | Teste negativo |
| Production divergente do marcador aprovado | Bloquear/alertar conforme política aprovada | Teste negativo e recuperação |
| URL ausente/malformada | Falha sanitizada, sem URL em saída/log | Teste de mensagem/log |
| URL canônica ausente, fallback presente | Não alternar ambiente silenciosamente | Teste regressivo |
| Backend divergente | Não iniciar rotas Prisma | Teste da ordem de inicialização |
| Deploy Preview | Usar somente branch Preview autorizada | Verificação de deployment |
| Migration/seed | Separados do build comum | Revisão do workflow/gate |

## Aprovação

Executar testes positivos/negativos só depois da identidade e autorização, em ambiente não produtivo comprovado; revisar logs e conexões web/backend. **Resultado atual:** cobertura parcial em código; execução não realizada; isolamento real não comprovado.

Consulte [relatório consolidado](ETAPA_06_1H_DISCOVERY_REPORT.md).

