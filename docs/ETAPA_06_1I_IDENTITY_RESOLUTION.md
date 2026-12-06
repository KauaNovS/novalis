# NOVALIS — Etapa 06.1-I: identidade e rastreabilidade

**Consulta:** 05/12/2026. **Modo:** somente leitura. **Conclusão:** Gate 0 continua bloqueado.

## Estado preservado
Repositório KauaNovS/novalis, branch local codex/novalis-incorporadoras-ui, HEAD d98f98a48b79d0ca58a8ef4fb256443bd8d9b6e5. Alterações preexistentes mantidas.

## Evidências novas
- Vercel Production READY: main, SHA b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd, deployment de 29/08/2026.
- Preview READY mais recente: codex/novalis-incorporadoras-ui, SHA 79ef70cdbbb94b4fd6529d13145ac75dae067af6, de 04/12/2026.
- DATABASE_URL é manual, Secret/Sensitive, Production-only. API retorna decrypted=false; host não revelado.
- Variáveis NOVALIS_* pertencem à integração Neon e têm escopo Preview+Production; valores ocultos.
- A configuração Marketplace Neon retornou projects vazio, sem Project ID selecionado que prove destino.
- A branch Neon neon-blue-kite/main tem estado ready e restrição cujo motivo é “vercel production branch”. Isso torna-a candidata provável, mas não prova que seja o destino da variável manual nem vincula inequivocamente ao projeto Vercel novalis.
- Branch novalis/production aparece archived; não a tratar como conexão operacional atual sem evidência.
- Preview usa no código publicado o fallback NOVALIS_DATABASE_URL porque DATABASE_URL só existe em Production; host e branch do fallback não comprovados.
- CI do commit 79ef70c falhou ao instalar dependências; os jobs Build & Push Docker Image e Build foram pulados.
- CI publica imagem backend no GHCR, mas hosting, imagem ativa e env vars do serviço não foram identificados.
- Backend Express tem PrismaClient próprio; /health indica apenas saúde do processo.

## Matriz
| Componente/ambiente | Host/Neon | Commit/imagem | Estado |
|---|---|---|---|
| Web Production | Candidato: neon-blue-kite/main; URL manual não correlacionada | b86380a | Bloqueado |
| Web Preview | Host/branch desconhecidos; usa fallback integrado | 79ef70c | Bloqueado |
| Backend Production | Hosting e banco desconhecidos | Sem imagem ativa comprovada | Bloqueado |
| Backend Preview | Não comprovado; CI do Preview pulou imagem | — | Não comprovado |
| Development | Compose define Postgres local | d98f98a local | Parcial |

## Revisores e ferramentas
Consultas administrativas Vercel/Neon e GitHub; revisão do repositório e documentação oficial. Skills Vercel env/deploy e Neon Postgres. Dois revisores independentes examinaram containers/workflows. Nenhum segredo foi revelado; nenhum teste, SQL, alteração, deploy ou commit foi executado.

## Riscos e próximos passos
Não há acesso cruzado comprovado. Há isolamento Preview não comprovado; evitar seed, migration e gravações sensíveis. Owner da Vercel deve comparar localmente o host da URL Production e informar somente hostname + IDs Neon; identificar também nomes/escopos das variáveis compartilhadas. Depois, identificar o serviço que consome a imagem GHCR, sua tag/digest/commit e o host do banco, sem enviar valores secretos.

## Gates
Gate 0 identidade: BLOQUEADO. Gate 1 isolamento: BLOQUEADO. Gate 2 integridade: não avaliado, sem testes. Gate 3 publicação: bloqueado.

Ver também [Production](PRODUCTION_DATABASE_IDENTITY.md), [Preview](PREVIEW_DATABASE_IDENTITY.md), [backend](BACKEND_DEPLOYMENT_IDENTITY.md), [isolamento](NOVALIS_ENVIRONMENT_ISOLATION_PLAN.md), [remediação](NOVALIS_INFRASTRUCTURE_REMEDIATION_PLAN.md) e [segurança](ETAPA_06_1I_SECURITY_REVIEW.md).

## Fontes oficiais consultadas

- [Variáveis sensíveis da Vercel](https://vercel.com/docs/environment-variables/sensitive-environment-variables): valores Sensitive não ficam legíveis após salvos.
- [Variáveis por ambiente Vercel](https://vercel.com/docs/environment-variables/manage-across-environments): escopos e configuração por ambiente.
- [Neon e integrações de Preview da Vercel](https://neon.com/blog/neon-ga): contexto de branches criadas por integração; não comprova comportamento desta configuração específica.
- [Publicação de pacotes via GitHub Actions](https://docs.github.com/en/packages/managing-github-packages-using-github-actions-workflows/publishing-and-installing-a-package-with-github-actions): o workflow publica artefatos; isso não identifica o hosting que os executa.
- [Connection URLs do Prisma](https://docs.prisma.io/docs/orm/v7/reference/connection-urls): contexto da variável de conexão usada pelo cliente.

