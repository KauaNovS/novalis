# NOVALIS — Etapa 06.1-K: revisão de segurança

**Data:** 05/12/2026. **Escopo:** CI/CD, Prisma, backend, secrets e isolamento. Nenhum segredo foi lido ou reproduzido; nenhum banco ou serviço externo foi alterado.

## Achados e resposta

| Severidade | Achado | Mitigação/estado |
|---|---|---|
| Crítica | `main` remoto executa `db push --accept-data-loss` e seed dentro do build | Build local já foi separado; teste estático adicionado. Production remoto continua sem correção até futura publicação |
| Alta | Destino de Production e Preview Neon não demonstrado | Continua bloqueado; não inferir candidato como verdade |
| Alta | Handler global não cobria `catch` locais que retornavam mensagens de erro | Rotas e importadores sanitizados; logs guardam operação e tipo normalizado |
| Alta | Workflow de deploy usava CLI sem pin e token como argumento; disparava em push `main` | Agora manual, exige confirmação, limita branch, fixa checkout e CLI; ainda requer configurar protection rules externas |
| Alta | Estado aplicado das migrations remoto desconhecido; sem `migration_lock.toml` | Não executar migration; estratégia documentada |
| Média | Guards de URL usam marcadores configuráveis e podem gerar confiança falsa se preenchidos incorretamente | Documentado: exigir hostname e IDs do endpoint Neon como evidência independente |
| Média | Normalizador de unidade podia gravar por padrão | Agora dry-run por padrão, Development somente, `--apply` e `NOVALIS_ALLOW_DATA_MUTATION=true` obrigatórios |
| Média | Backend runtime não rastreado apesar da publicação GHCR | Hosting, imagem ativa e DB continuam pendentes de confirmação Owner |
| Média | CI ainda referencia várias Actions por tags mutáveis, incluindo scanner em `master` | Registrado como hardening pendente; não fixado sem validar SHAs e compatibilidade |
| Baixa/Média | `docker-compose.yml` tem credenciais demonstrativas locais em texto claro | Não são credenciais Production; remover/substituir por env obrigatórias em etapa própria |
| Alta | Rotas web ainda retornam `error.message` em várias respostas 500 e algumas fazem log do objeto de erro | Pendente de remediação ampla e teste de compatibilidade; não foi misturado à etapa de pipeline |
| Média | `docker-compose.yml` referencia `backend/scripts/init-db.sql`, que não existe no worktree | Configuração local possivelmente obsoleta; validar compose em etapa própria, sem iniciar serviços nesta auditoria |

## Controles adicionados

- Testes de regressão estáticos para build, postinstall, Docker, CI, deploy e normalizador.
- Sanitização de erros de API/importação e campo de erro salvo em `Importacao`.
- Deploy Vercel do workflow GitHub passa a ser manual e confirma branch `main`.
- Preflight bloqueia scripts comuns de build que incluam comando de schema/seed.

## Limites da revisão

- Sem acesso a tabelas, credenciais, logs com payloads sensíveis ou runtime do backend.
- Build local anterior usou URL sintética; não valida Vercel nem banco.
- Nenhum secret-scan ou scanner de dependências foi executado nesta etapa.
- Sanitização ampla das rotas Next.js permanece pendente; a busca encontrou 73 ocorrências de `error.message` e logs de exceções em `src/app/api`.
- As proteções de aprovação do environment `production` e a configuração de deploy automático do Git Integration Vercel precisam ser conferidas no painel.

## Referências oficiais

- [Prisma Migrate — produção](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production)
- [Prisma Seeds](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/seeding)
- [GitHub Actions — uso seguro](https://docs.github.com/en/actions/reference/security/secure-use)
- [Secrets no GitHub Actions](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)
- [Vercel CLI 68.6.0](https://www.npmjs.com/package/vercel)
