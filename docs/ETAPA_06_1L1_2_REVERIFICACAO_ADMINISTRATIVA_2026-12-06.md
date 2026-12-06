# NOVALIS — rechecagem administrativa da Etapa 06.1-L1.2

**Data:** 06/12/2026. **Modo:** leitura de metadados; secrets não descriptografados.

## Vercel — dados atuais consultados

- Projeto `novalis`, Project ID `prj_Nw2I5Wc8u5UVPBrihqESpIEZtFuV`.
- Production mais recente: `READY`, branch `main`, SHA `b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd`.
- Preview mais recente: `READY`, branch `codex/novalis-incorporadoras-ui`, SHA `79ef70cdbbb94b4fd6529d13145ac75dae067af6`.
- GitHub confirma a branch remota `codex/novalis-incorporadoras-ui` no mesmo SHA `79ef70cdbbb94b4fd6529d13145ac75dae067af6`.
- O worktree local está em `d98f98a48b79d0ca58a8ef4fb256443bd8d9b6e5`, quatro commits à frente da referência remota local e com alterações não commitadas.

## Variáveis Vercel — somente metadados

| Variável | Escopo | Tipo/origem | Host/valor |
|---|---|---|---|
| `DATABASE_URL` | Production | Manual, sensitive/secret | Protegido; não retornado |
| `DIRECT_URL` | Production | Manual, sensitive/secret | Protegido; não retornado |
| `NOVALIS_DATABASE_URL` e outras `NOVALIS_*` | Preview + Production | Neon integration-store secrets | Protegidos; não retornados |
| `NEXT_PUBLIC_APP_URL`, `JWT_SECRET` | Production | Config/secrets | Não relacionados à identificação do endpoint |

A leitura de uma variável individual pela API também retornou somente metadados, sem valor. Não foi usada `decrypt=true`, pois isso descriptografaria um conjunto amplo de secrets sem necessidade. A configuração de integração Neon associada tem `projectSelection: selected`, porém `projects: []`; não há mapeamento explícito de projeto Neon retornado nessa configuração. A lista de connectors do projeto Vercel também está vazia.

## Neon — limite operacional

As ferramentas Neon listadas no catálogo falharam antes da consulta com `Unknown tool` para `neon.list_projects` e `neon.search`. O CLI `neonctl` não está instalado. Assim, projetos, branches, IDs e hostnames Neon atuais não puderam ser revalidados. O hostname mostrado na imagem Neon anterior permanece evidência histórica e não prova o destino usado pela Vercel.

Após a mensagem mais recente, a listagem foi tentada novamente; retornou o mesmo `Unknown tool`. O estado de permissões do app Neon registra conexões com escopo de leitura/escrita, então a falha observada é do roteamento/disponibilidade da ferramenta, não uma negativa de autorização.

## Evidência adicional recebida e correlação Vercel

O Owner informou que consultou o Neon diretamente e forneceu estes identificadores: projeto `neon-blue-kite` (`bitter-cake-78773510`), branch `main` (`br-nameless-base-aw803asj`), endpoint `ep-ancient-math-awdxrgpn`, host pooled `ep-ancient-math-awdxrgpn-pooler.c-12.us-east-1.aws.neon.tech` e host direto `ep-ancient-math-awdxrgpn.c-12.us-east-1.aws.neon.tech`. Também informou que essa é a única branch atual do projeto. Esses detalhes são evidência fornecida pelo Owner a partir da leitura direta do console Neon; a ferramenta Neon desta sessão continua indisponível para confirmação independente.

A leitura read-only do store Vercel `store_B8cdSmeeM2BrqaFa` retornou:

- Nome `neon-blue-kite`, estado `available`, `externalResourceId` `bitter-cake-78773510`.
- Projeto Vercel `novalis`, ID `prj_Nw2I5Wc8u5UVPBrihqESpIEZtFuV`, vinculado ao store para `preview` e `production`.
- Prefixo de variáveis `NOVALIS`; o store fornece `NOVALIS_DATABASE_URL` e variáveis relacionadas como secrets.

Isso confirma a associação administrativa do store Neon ao projeto Vercel e ao projeto Neon informado. Não expôs valores secretos. A tentativa de `neon_describe_project` ainda falhou com `Unknown tool`.

### O que a correlação comprova — e o que não comprova

- **Comprovado:** a integração Vercel Neon conectada ao NOVALIS corresponde ao projeto `bitter-cake-78773510`; o store tem escopo Preview e Production.
- **Informado pelo Owner, não reconsultado via Neon MCP:** branch `main`, Branch ID, endpoint/hosts e a afirmação de que é a única branch.
- **Preview:** o deployment publicado pode usar a variável integrada `NOVALIS_DATABASE_URL`; a identidade do valor efetivamente injetado não foi exposta. Portanto, não afirmar acesso real à branch `main` sem a associação de branch do deployment.
- **Production:** `DATABASE_URL` é manual e Production-only; a aplicação prioriza essa variável. O store mapeado não prova que a URL manual aponta para `bitter-cake` ou para `main`.
- **Backend separado:** runtime, commit e conexão efetiva ainda não identificados.

O Owner também relata que as tabelas `Planta`, `Importacao` e `ImportEvidence` aparecem no `bitter-cake` e correspondem ao schema do commit `b86380a`. Isso sustenta que a estrutura foi aplicada naquele projeto, mas não identifica qual URL o runtime de Production usou para aplicar a alteração.

## Teste de atividade proposto

Foram tentadas leituras dos endpoints `ep-ancient-math-awdxrgpn` e `ep-square-resonance-ayju87u7` para obter estado e `last_active`; ambas falharam antes da consulta com `Unknown tool` no conector Neon. A navegação local do browser também não está disponível nesta sessão. A auditoria do código mostra que as APIs que consultam o Prisma exigem sessão autenticada; o endpoint de login faria escrita (`lastLogin` e gamificação) após autenticação válida. Portanto, não foi feito login, requisição de escrita ou tentativa com credenciais incorretas. Para esse método, o Owner precisa fazer uma ação normal autenticada na aplicação e observar o Neon no console, ou retornar o endpoint que mudou atividade.

## Nota técnica sobre `DIRECT_URL`

No código atual do checkout, `prisma/schema.prisma` declara somente `url = env("DATABASE_URL")`. Não declara `directUrl = env("DIRECT_URL")`; a busca no schema, aplicação, backend, scripts e workflows também não encontrou uso operacional de `DIRECT_URL`. Portanto, não há evidência de que migrations usem `DIRECT_URL` neste checkout.

## Conclusão e próxima dependência

**Gate 0 parcialmente fechado:** integração do store Neon ao projeto Vercel NOVALIS e ao Project ID Neon `bitter-cake-78773510` confirmados. A identidade efetiva do banco Production permanece **não comprovada** porque o `DATABASE_URL` manual tem precedência e seu hostname não foi correlacionado. Preview também requer confirmação do branch associado ao deployment, e Backend permanece desconhecido. Não é preciso compartilhar secrets no chat. Não houve SQL, alteração de serviço, commit, push ou deploy.
