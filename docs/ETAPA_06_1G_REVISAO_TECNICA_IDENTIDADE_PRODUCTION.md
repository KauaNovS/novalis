# NOVALIS — Etapa 06.1-G: revisão técnica da identidade de Production

**Data:** 05/12/2026  
**Modo:** auditoria somente leitura; nenhuma alteração de aplicação ou serviço externo.  
**Decisão:** verificar primeiro a origem administrativa. Se ela não existir, uma verificação de runtime pode identificar o destino, mas depende de uma mudança de código/publicação cuidadosamente aprovada. O Gate 0 permanece bloqueado.

## 1. Estado inicial

- A Vercel tem o projeto `novalis` e uma variável secreta `DATABASE_URL` no escopo `Production`.
- O valor não é legível depois de salvo como Secret/Sensitive. A consulta individual administrativa retornou `decrypted=false`; a lista sem descriptografia não revelou o hostname. [Documentação da Vercel](https://vercel.com/docs/environment-variables/sensitive-environment-variables)
- A integração Neon fornece variáveis próprias no escopo `Preview` e `Production`, mas não há metadado que ligue o registro manual `DATABASE_URL` a essa integração.
- Dois projetos Neon continuam candidatos sem correspondência comprovada: `neon-blue-kite/main` e `novalis/production`.
- A árvore de trabalho tem alterações locais anteriores ainda não commitadas. Elas foram preservadas.

## 2. Evidências encontradas

### Vercel e integração

- `DATABASE_URL`: criada pelo usuário Kaua em 29/08/2026; escopo Production; secreta; comentário vazio; sem metadado de integração.
- Variáveis `NOVALIS_*`: fornecidas pela mesma configuração da integração Neon, em Preview e Production.
- Não foi possível consultar o valor do host nem identificar a branch a partir do cadastro da variável.
- A consulta de variáveis do projeto não encontrou os marcadores `NOVALIS_DATABASE_ENVIRONMENT`, `NOVALIS_DATABASE_EXPECTED_HOST` e `NOVALIS_PRODUCTION_DATABASE_HOST`. O inventário de variáveis compartilhadas da equipe não estava disponível pela consulta utilizada, portanto a conclusão sobre esses marcadores se limita ao escopo do projeto.

### Projetos Neon

| Projeto | ID | Branch / ID | Evidência | Correspondência com o Prisma Production |
|---|---|---|---|---|
| `neon-blue-kite` | `bitter-cake-78773510` | `main` / `br-nameless-base-aw803asj` | Selo Production no painel; endpoint pooled visto no Connect | Não comprovada |
| `novalis` | `fragrant-morning-31155214` | `production` / `br-nameless-star-ay0847bb` | Branch identificada nos metadados; estado arquivado na consulta anterior | Não comprovada |

O selo Production de uma branch e o hostname mostrado no Connect são evidências da branch selecionada no Neon, não da variável manual usada pela aplicação.

## 3. Auditoria do código

### Caminho Prisma web

- `prisma/schema.prisma` define `url = env("DATABASE_URL")` e não declara `directUrl`.
- No commit atualmente listado como Production (`b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd`, branch `main`), `src/lib/prisma.ts` usa `DATABASE_URL || NOVALIS_DATABASE_URL`; quando falta `DATABASE_URL`, copia o fallback para `process.env.DATABASE_URL` antes de criar o Prisma Client.
- O deployment Preview mais recente identificado no Vercel corresponde ao commit `79ef70cdbbb94b4fd6529d13145ac75dae067af6`; portanto, não é o commit local `d98f98a48b79d0ca58a8ef4fb256443bd8d9b6e5`. A versão de código implantada no Preview foi listada sem confirmação de que contenha as alterações locais de isolamento. O commit local `d98f98a` não foi encontrado como deployment pelo identificador consultado.
- O worktree local está no `d98f98a`, quatro commits à frente do upstream observado, e contém alterações não commitadas que removem o fallback e introduzem validação estrita. Essas alterações **não** estão no Production nem naquele deployment Preview porque não fazem parte do commit implantado.

**Consequência:** em Production, como `DATABASE_URL` existe, o código seleciona essa variável. Em Preview, o inventário mostra `DATABASE_URL` somente em Production e `NOVALIS_DATABASE_URL` em Preview e Production; o código publicado, portanto, cai no fallback da integração. O destino dessa variável integrada em Preview não foi comprovado, então há risco potencial de compartilhamento de banco. Isto não prova que Preview escreve em Production, mas impede considerar o isolamento seguro.

### Guardas locais ainda não publicadas

- `src/lib/prisma.ts` executa `assertDatabaseEnvironment(process.env)` antes de instanciar o singleton.
- A validação requer `DATABASE_URL`, `NOVALIS_DATABASE_ENVIRONMENT`, `NOVALIS_DATABASE_EXPECTED_HOST` e `NOVALIS_PRODUCTION_DATABASE_HOST`, compara `VERCEL_ENV` quando disponível e recusa o host Production em ambientes não Production.
- Como os três marcadores não existem no inventário de variáveis do projeto, publicar esse código sem provisionar configuração coerente tende a fazer importações de Prisma falharem. Isso pode causar indisponibilidade nas rotas e páginas que importam o singleton. Não publicar para experimentar.

### Backend separado

- `backend/src/index.ts` cria um processo Express independente e a rota `/health` só confirma vida do processo, não conectividade nem identidade do banco.
- `backend/src/modules/api/intelligenceRoutes.ts` instancia outro `PrismaClient` no nível do módulo.
- O código local agora valida o ambiente antes de importar esse router, mas essa mudança também não está no commit Production.
- A auditoria Vercel não comprova que o backend está hospedado nesse projeto Vercel; se houver outro deployment ativo, seu ambiente e sua versão precisam ser identificados separadamente antes de afirmar qual conexão o backend usa.

### Testes e scripts

- `tests/database-environment.test.mjs` cobre ambiente explícito, recusa do host Production em Preview, divergência de `VERCEL_ENV`, recusa por configuração incompleta e ausência de fallback.
- Os testes usam URLs sintéticas e não demonstram qual host está configurado na Vercel.
- `.github/workflows/ci.yml` define uma conexão Postgres local fictícia para validação/build; CI não comprova a identidade do banco Production.
- `scripts/guarded-prisma.cjs` e o seed local exigem Development e marcadores explícitos antes de schema/seed.
- Testes não foram executados nesta etapa; arquivos de teste e CI foram inspecionados.

## 4. Por que os marcadores estão ausentes

Os marcadores foram adicionados ao worktree na etapa local de isolamento, mas não constam no inventário project-scoped da Vercel. Não foi encontrada evidência de que tenham sido configurados depois. Não há dados suficientes para afirmar se isso ocorreu por decisão consciente, falta de etapa de configuração ou existência de valores compartilhados da equipe. A API consultada não ofereceu o inventário de shared variables necessário para eliminar essa última possibilidade.

## 5. Comparação das alternativas

| Alternativa | Segurança | Complexidade | Risco operacional / indisponibilidade | Dependências e autorização |
|---|---|---|---|---|
| **A. Recuperar a origem administrativa** | Mais alta: não exige ler segredo nem abrir conexão | Baixa | Muito baixo; sem efeito em runtime | Pessoa que cadastrou a variável, administrador Vercel/Neon, password manager ou registro original autorizado |
| **B. Verificação pelo Prisma singleton** | Alta se autenticada, temporária, somente leitura e com resposta filtrada | Média | Baixo para uma query; publicação tem risco alto enquanto os marcadores faltarem; pode acordar o compute e consumir quota | Alteração de código, teste, revisão de segurança e autorização separada para deployment Production |
| **C. Metadados/admin do Neon** | Alta e somente leitura | Baixa a média | Baixo; observação de logs/compute pode ser incompleta | Host efetivo ou configuração administrativa que vincule a URL manual ao projeto; o painel atual não fornece esse vínculo |

**Ordem recomendada:** A primeiro; C como corroboradora; B somente se A e C não fornecerem evidência suficiente e depois de uma revisão/aprovação específica. Repetir a leitura da mesma variável secreta não é uma alternativa, pois a API já retorna `decrypted=false`.

## 6. Revisão da alternativa Runtime

Uma verificação futura poderá usar o Prisma singleton já existente, sem criar outro cliente nem ler tabelas de negócio:

```sql
SELECT current_database() AS database_name,
       inet_server_addr()::text AS server_ip;
```

No mesmo processo, a aplicação poderá derivar somente o hostname de `process.env.DATABASE_URL`. A query via singleton demonstra que a conexão usada pelo Prisma alcançou um servidor; o hostname identifica o endpoint Neon e deve ser mapeado para project ID e branch ID pelos metadados administrativos do endpoint. O IP isolado não prova projeto/branch.

Controles exigidos antes de qualquer implementação:

- Node runtime, método não mutável e chamada única por usuário `MASTER` autenticado.
- Resposta mínima: hostname, nome do banco e IP do servidor; sem role, URL, usuário, senha, token, parâmetros, tabelas ou registros.
- `Cache-Control: no-store`; nenhuma resposta ou URL em logs; erros devolvem texto genérico e não são serializados em log com detalhes da conexão.
- Sem conexão adicional: reutilizar o singleton importado pela aplicação.
- Endpoint temporário removido após capturar a evidência, sem rota pública permanente de diagnóstico.
- Conferir consumo/custo antes da query, pois uma conexão pode acordar compute suspenso.

### Bloqueio estrutural atual

O código guardado local exige marcadores que não constam no inventário project-scoped da Vercel. A verificação runtime não deve ser publicada junto com esse guard até existir um plano separado para os valores por ambiente e para o comportamento de rollback. Alterar os marcadores em Production também é uma mudança operacional e está fora desta etapa.

## 7. Riscos e critérios de parada

- **Indisponibilidade:** publicar o guard local sem valores coerentes pode quebrar rotas que importam Prisma; parar antes de qualquer deploy.
- **Integridade:** uma query de identidade não escreve dados, mas deve usar a instância de Production somente após autorização específica e conferência de escopo.
- **Preview:** a versão publicada usa fallback de `NOVALIS_DATABASE_URL`; até confirmar seu host, suspender operações de escrita e não executar seed/migration em Preview.
- **Compute/quota:** não executar consulta se houver risco de custo/limite não avaliado; interromper se Neon iniciar upgrade pago ou apontar quota.
- **Exposição:** não registrar exceções Prisma, URLs ou resposta completa. Se algum segredo aparecer em log, parar e iniciar procedimento de rotação com o administrador.
- **Reversão:** remover a instrumentação e fazer rollback do deployment temporário para o deployment Production anterior conhecido; não alterar variáveis/banco durante o rollback sem aprovação.

## 8. Plano operacional futuro (não executado)

1. Pedir ao responsável que cadastrou `DATABASE_URL` para localizar sua fonte original e comparar o host localmente com os endpoints Neon.
2. Se encontrar origem, registrar hostname e project/branch IDs não secretos e corroborar com metadados Neon. Gate 0 pode então ser reavaliado sem deploy.
3. Se não encontrar origem, revisar o inventário de ambientes compartilhados com um Owner Vercel e confirmar deployment/backend efetivamente usado.
4. Preparar uma mudança isolada e revisável para verificação Prisma, sem alterar rotas de negócio nem variáveis; incluir teste unitário do sanitizador e teste de autorização.
5. Analisar os marcadores em um deployment Preview sem credenciais Production. Se não for possível proteger Production da validação antes do diagnóstico, não incluir o guard na mesma publicação da instrumentação.
6. Antes de Production, obter autorização explícita para a janela e avaliar risco/consumo. Executar uma única chamada autenticada, capturar só os identificadores, mapear o hostname no Neon e remover a instrumentação.
7. Comparar a resposta com ambos os projetos, registrar evidência e revogar quaisquer acessos temporários usados.

## 9. Critérios de aprovação

- [ ] Fonte administrativa da conexão recuperada ou plano runtime aprovado.
- [ ] Deployment e backend Production que realmente atendem tráfego identificados.
- [ ] Marcadores ausentes e eventual escopo compartilhado esclarecidos antes de publicar guards.
- [ ] Hostname obtido pelo Prisma singleton, sem segunda conexão ou segredo na resposta/log.
- [ ] Host mapeado a projeto e branch Neon por metadados do endpoint.
- [ ] Autenticação, `no-store`, minimização e remoção da instrumentação revisadas.
- [ ] Risco de compute/quota aceito e plano de rollback aprovado.

## 10. Pendências e próximo passo

- O responsável identificado pelo cadastro é Kaua, mas não há comentário nem registro da fonte original.
- O inventário project-scoped não contém os três marcadores; shared variables não foram enumeradas.
- `DATABASE_URL` Production segue sem hostname, projeto ou branch confirmados.
- `neon-blue-kite/main` e `novalis/production` seguem sem correspondência comprovada.
- O deployment Production atual não contém as alterações de isolamento do worktree; o Preview também está publicado de um commit sem essas alterações.

**Recomendação imediata:** solicitar ao responsável pelo cadastro original a fonte autorizada da conexão e comparar localmente o hostname. Só se isso falhar, preparar a Etapa 06.1-H para instrumentação runtime com revisão e autorização próprias. A Etapa 06.1-G conclui a decisão técnica, mas **não libera o Gate 0, a criação do Preview nem alterações na Vercel/Neon**.

## 11. Ações desta etapa

- Realizadas: inspeção read-only dos schemas, inicializadores Prisma, guards locais, backend, rotas, testes, scripts, variáveis Vercel não descriptografadas, metadados de deployments e histórico do código.
- Preservadas: todas as alterações preexistentes do worktree.
- Não realizadas: alteração de código de aplicação, testes, SQL, migration, seed, configuração Vercel/Neon, criação de recurso, commit, push ou deploy.
