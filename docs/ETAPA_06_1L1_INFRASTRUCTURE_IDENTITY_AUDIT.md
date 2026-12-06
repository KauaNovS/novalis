# NOVALIS — Etapa 06.1-L1: auditoria de identidade da infraestrutura

**Data de referência:** 05/12/2026. **Modo:** somente leitura. **Resultado:** identidade dos bancos não comprovada; isolamento não pode ser aprovado.

## Escopo e método

Foram usados o conector administrativo Vercel, GitHub fetch read-only, leitura do worktree e relatórios anteriores da Etapa 06.1-G a 06.1-K. A tentativa de distribuir tarefas a três agentes especialistas falhou porque os agentes atingiram o limite de uso; a investigação continuou pelo agente principal. O conector Neon não estava disponível durante a execução desta etapa, então não foi possível renovar o inventário diretamente. Nenhuma URL foi descriptografada, nenhum SQL/conexão de banco foi executado e nenhum recurso externo foi modificado.

## Estado local preservado

- Repositório: `KauaNovS/novalis`.
- Branch: `codex/novalis-incorporadoras-ui`.
- HEAD: `d98f98a48b79d0ca58a8ef4fb256443bd8d9b6e5`.
- O worktree já continha alterações rastreadas e não rastreadas de etapas anteriores; todas foram preservadas.
- Não houve checkout, reset, limpeza, commit, push ou deploy.

## Evidências atuais

### Vercel

- Projeto `novalis`, ID `prj_Nw2I5Wc8u5UVPBrihqESpIEZtFuV`; framework Next.js. Consulta administrativa em 05/12/2026.
- Deployment Production mais recente na consulta: READY, branch `main`, SHA `b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd`.
- Preview mais recente: READY, branch `codex/novalis-incorporadoras-ui`, SHA `79ef70cdbbb94b4fd6529d13145ac75dae067af6`.
- `DATABASE_URL`: manual, sensitive/secret, escopo Production; consulta sem descriptografia retornou `decrypted=false`. Host e destino Neon não estão no metadado.
- `DIRECT_URL`: manual, sensitive/secret, escopo Production; destino desconhecido. O schema Prisma local atualmente declara apenas `url = env("DATABASE_URL")`, sem `directUrl`.
- Variáveis `NOVALIS_*`: fornecidas pelo armazenamento de integração Neon, escopos Preview e Production, `decrypted=false`. O metadado compartilha o mesmo identificador de configuração de integração, mas não revela branches/endpoints por ambiente.
- Marcadores `NOVALIS_DATABASE_ENVIRONMENT`, `NOVALIS_DATABASE_EXPECTED_HOST` e `NOVALIS_PRODUCTION_DATABASE_HOST` não aparecem no inventário project-scoped retornado. Variáveis compartilhadas da equipe não foram enumeradas.
- A lista Vercel de connectors e connections do projeto retornou vazia. Isso não contradiz o `contentHint` integration-store presente em variáveis; apenas significa que os endpoints de consulta de connectors não expuseram conexões enumeráveis.
- Não há custom environments cadastrados.

### Neon

O conector Neon não estava disponível nesta execução. As evidências históricas dos relatórios anteriores são referências, não uma nova confirmação:

| Candidato | Projeto / branch | Estado nesta etapa |
|---|---|---|
| `neon-blue-kite` | Project `bitter-cake-78773510`; branch `main`, ID `br-nameless-base-aw803asj` | Candidato anteriormente observado; relação com `DATABASE_URL` não comprovada |
| `novalis` | Project `fragrant-morning-31155214`; branch `production`, ID `br-nameless-star-ay0847bb` | Histórico dizia arquivada; não comprova o destino operacional |

Uma imagem anteriormente fornecida pelo Owner mostrava a tela Connect da branch `neon-blue-kite/main`; isso identifica a branch selecionada na interface, não associa essa branch à variável manual Production nem ao Preview. Nenhuma branch deve ser escolhida por nome ou por selo visual.

### GitHub, Prisma e backend

- GitHub `main` em `package.json` mantém o build `prisma generate && prisma db push --accept-data-loss --skip-generate && node prisma/seed.js && next build` (arquivo remoto lido nesta etapa). O deployment Production atual foi associado ao SHA `b86380a...`; existe risco de efeitos no banco durante build, sem prova de que uma gravação tenha ocorrido.
- O workflow remoto de deploy roda em `push` para `main`, instala Vercel CLI sem versão fixa e passa token por argumentos. A correção local da Etapa 06.1-K não foi publicada.
- O trabalho local declara `DATABASE_URL` no datasource Prisma; `src/lib/prisma.ts` valida os marcadores e cria singleton Prisma sem fallback para a integração.
- O backend instancia outro Prisma Client em `backend/src/modules/api/intelligenceRoutes.ts`; a inicialização local valida variáveis antes de importar o router. Não há evidência de que o backend rode na Vercel.
- `.github/workflows/ci.yml` publica container no GHCR em push à `main`. GHCR é registry, não prova de runtime. O Vercel workflow publicado não faz deploy da API.
- Host de backend, serviço ativo, digest/tag implantados, commit ativo, variáveis e banco efetivo permanecem desconhecidos.

## Matriz de identidade consolidada

| Ambiente | Host | Projeto Neon | Branch | Caminho de código | Conclusão |
|---|---|---|---|---|---|
| Web Production | Não revelado | Desconhecido | Desconhecida | Vercel `DATABASE_URL` → Prisma | Parcial: variável/escopo confirmados, destino não |
| Web Preview | Oculto na integração | Desconhecido | Desconhecida | Código publicado anterior usa fallback para `NOVALIS_DATABASE_URL` | Parcial; isolamento não provado |
| Development | Não identificado administrativamente | Desconhecido | Desconhecida | Código local exige `DATABASE_URL` explícita e marcadores | Desconhecido fora dos testes sintéticos |
| Backend | Oculto/desconhecido | Desconhecido | Desconhecida | Serviço externo desconhecido → PrismaClient backend | Desconhecido |

## Riscos e limites

1. **Crítico:** o build publicado em `main` pode executar `db push --accept-data-loss` e seed no ambiente Production; sem evidência de que foi executado contra dados ou de impacto material.
2. **Alto:** Preview não tem isolamento comprovado; as variáveis de integração têm escopos Preview+Production e o código remoto tem fallback, mas isso não demonstra que os endpoints sejam iguais.
3. **Alto:** banco Production não associado a Project ID/Branch ID; os candidatos não constituem prova.
4. **Alto:** backend sem hosting e identidade de banco demonstrados.
5. **Médio:** `DIRECT_URL` existe em Production, mas não aparece no datasource Prisma examinado; seu propósito/consumidor efetivo não está estabelecido.
6. **Médio:** escopo de shared variables da equipe não enumerado.
7. **Médio:** branch local tem guards rigorosos não publicados e Vercel não mostra marcadores project-scoped; publicar sem configuração compatível pode falhar fechado.

## Gates L1

| Gate | Estado | Motivo |
|---|---|---|
| L1-G0 inventário Neon | PARCIAL | Candidatos documentados historicamente; inventário atual não disponível nesta sessão |
| L1-G1 Production | BLOQUEADO | Variável secreta sem hostname/Project ID/Branch ID |
| L1-G2 Preview | BLOQUEADO | Origem integrada e escopo conhecidos, endpoint/branch desconhecidos |
| L1-G3 Development | BLOQUEADO | Nenhum banco real identificado |
| L1-G4 Backend | BLOQUEADO | Hosting, imagem, ambiente e banco não identificados |
| L1-G5 Vercel | PARCIAL | Escopos/origem e deployments correlacionados; segredo não correlacionado ao Neon |
| L1-G6 Prisma | APROVADO | Caminhos e dois Prisma clients identificados no código local; sem provar destinos efetivos |
| L1-G7 isolamento | BLOQUEADO | Nenhum mapeamento de endpoint independente por ambiente |
| L1-G8 evidência independente | PARCIAL | Vercel/GitHub/código cruzados; falta evidência administrativa Neon atual e backend runtime |
| L1-G9 worktree | APROVADO | Branch/HEAD e alterações preexistentes preservadas |

## Próxima etapa

Usar o procedimento em [ações do Owner](ETAPA_06_1L1_OWNER_ACTIONS.md) para fechar lacunas de identificação. Depois, revalidar o inventário Neon com o conector disponível e, somente após comprovar endpoints, avaliar consultas SQL read-only em banco explicitamente identificado. Não avançar à Etapa 06.1-L2 enquanto Production/Preview/backend continuarem sem identidade inequívoca.
