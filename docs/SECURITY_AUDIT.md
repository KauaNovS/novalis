# NOVALIS — auditoria de segurança (Etapa 06.1-H)

**Escopo:** revisão estática/read-only. Não é teste de invasão.

## Achados

1. **Isolamento Preview não demonstrado — impacto potencial alto, probabilidade desconhecida.** Código publicado tem fallback; endpoint não identificado. Não é incidente comprovado.
2. **Guardas locais não implantadas — risco operacional.** Marcadores não aparecem no inventário project-scoped; escopo compartilhado não foi verificado. Publicar sem configuração pode impedir inicialização Prisma.
3. **Backend separado — configuração independente.** Outro cliente/processo exige identidade, autorização e deployment próprios.
4. **Diagnóstico runtime pode vazar informação.** Erros Prisma devem ser sanitizados; resposta deve ter autenticação e `no-store`.
5. **Autenticação MASTER depende do banco.** Helper observado valida token e consulta usuário com Prisma; diagnóstico continua dependendo da conexão a investigar.
6. **Liveness não é identidade.** `/health` não comprova banco.
7. **Credenciais de desenvolvimento em compose.** São configuração local, não evidência Production; não as reutilizar nem reproduzir em relatórios.

## Controles recomendados

- Não registrar URL, role, senha, parâmetros ou stack Prisma bruto.
- Não executar escrita, seed ou migration em Preview até provar seu destino.
- Não publicar guardas antes de inventariar variáveis compartilhadas e planejar rollback.
- Endpoint temporário, se necessário, deve reutilizar singleton, exigir autenticação, consultar somente leitura, retornar o mínimo e ser removido.
- Mapear hostname a projeto/branch via metadados Neon; IP sozinho não basta.

**Resultado:** nenhum acesso cruzado foi comprovado; isolamento também não foi comprovado. Gates 0 e 1 bloqueados. Consulte [relatório consolidado](ETAPA_06_1H_DISCOVERY_REPORT.md).

