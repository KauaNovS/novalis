# NOVALIS — Etapa 06.1-D: preparação do isolamento de Preview

**Data:** 05/12/2026  
**Status:** plano preparado; execução externa bloqueada até identificação inequívoca de Production.  
**Escopo desta etapa:** preparar a sequência técnica e os critérios de validação, sem criar bancos, alterar variáveis, executar migrações, publicar ou fazer deploy.

## 1. Resultado da preparação

O repositório já contém proteções locais que exigem `DATABASE_URL`, ambiente explícito e host esperado antes de inicializar o Prisma. Também contém testes unitários com URLs fictícias. Isso é uma boa barreira inicial, mas ainda não prova que um deployment Preview usa uma base separada.

O Neon Console mostrou `neon-blue-kite` / `main` com o selo `Production` e um hostname pooled desse endpoint. Essa tela confirma a associação apresentada pelo Neon, mas **não prova que a variável manual `DATABASE_URL` da Vercel aponta para o mesmo endpoint**. O relatório da Etapa 06.1-C continua sendo a referência: o destino dessa variável não foi confirmado.

## 2. Regras de segurança para a próxima execução

- Não tratar nomes de variáveis, selo de branch ou existência de integração como prova do conteúdo de `DATABASE_URL`.
- Não escolher entre `neon-blue-kite` e `novalis` por suposição. O identificador Production precisa ser confirmado pela origem da conexão usada pela aplicação.
- Não revelar, copiar para logs ou registrar URLs, usuários, senhas, tokens ou parâmetros de conexão.
- Não criar projeto/branch Neon, não alterar Vercel, não rodar restore, schema change, seed, push ou deploy nesta etapa.
- Parar se houver cobrança, upgrade, perda de dados ou necessidade de alterar Production; obter decisão explícita do responsável antes dessa ação externa.
- Manter todos os arquivos já modificados no worktree; esta preparação acrescenta somente este documento.

## 3. Plano técnico por gates

### Gate 0 — identificar a origem de Production

1. Confirmar, por um meio administrativo autorizado, o host ou o ID de projeto/branch efetivamente usado por `DATABASE_URL` em Production.
2. Comparar com os endpoints Neon conhecidos no relatório 06.1-C.
3. Registrar somente hostname e IDs não secretos. Se o destino não corresponder aos projetos conhecidos, interromper e pedir confirmação ao administrador Neon/Vercel.
4. Não alterar Production para facilitar a identificação.

**Saída exigida:** identidade do banco Production confirmada por evidência da conexão efetiva, não apenas pela integração Neon.

### Gate 1 — provar separação e viabilidade do destino Preview

1. Planejar um projeto Neon exclusivo para Preview, preferencialmente separado de Production por projeto e credencial.
2. Antes de criá-lo, confirmar limite/plano e ausência de cobrança ou upgrade. Se houver custo ou impacto na conta, parar para aprovação do responsável.
3. Confirmar política de backup e recuperação aplicável. Não restaurar dados reais sem definir anonimização e controles de acesso.
4. Preferir dados fictícios para a homologação inicial. Se uma cópia for indispensável, restaurar apenas em destino isolado e anonimizar informações pessoais antes de liberar acesso.

**Saída exigida:** projeto/branch Preview identificado, host próprio, credencial própria, custo entendido e política de recuperação registrada.

### Gate 2 — preparar configuração por ambiente

| Variável | Development | Preview | Production |
|---|---|---|---|
| `DATABASE_URL` | conexão de desenvolvimento | conexão exclusiva do Preview | valor atual, preservado |
| `NOVALIS_DATABASE_ENVIRONMENT` | `development` | `preview` | `production` |
| `NOVALIS_DATABASE_EXPECTED_HOST` | host de desenvolvimento | host Preview | host Production confirmado |
| `NOVALIS_PRODUCTION_DATABASE_HOST` | host Production confirmado | host Production confirmado | host Production confirmado |
| `VERCEL_ENV` | ausente localmente ou coerente | valor de sistema `preview` | valor de sistema `production` |

Configurar valores secretos somente no escopo necessário. Remover Preview do escopo de variáveis compartilhadas da integração Neon apenas depois de cadastrar a configuração isolada, validar o Preview e confirmar que nenhum serviço depende das variáveis antigas. Não apagar nem substituir variáveis antes dessa verificação.

O datasource Prisma atual usa `DATABASE_URL`; `DIRECT_URL` não está declarado como `directUrl`. Não adicionar nem reaproveitar `DIRECT_URL` como fallback sem uma decisão técnica específica e uma revisão separada.

### Gate 3 — endurecer e testar o código localmente

1. Manter a recusa antes da inicialização do Prisma quando faltar URL, ambiente, host esperado ou host Production.
2. Manter a recusa se o host Preview for igual ao Production ou se ambiente declarado divergir de `VERCEL_ENV`.
3. Cobrir explicitamente ausência de fallback para `NOVALIS_DATABASE_URL` e mensagens sem segredos.
4. Avaliar unificar a validação duplicada entre `src/lib/database-environment.cjs` e `backend/src/config/databaseEnvironment.ts`, ou adicionar testes equivalentes para evitar que web e backend aceitem regras diferentes.
5. Usar somente URLs fictícias nos testes automatizados e CI; nunca injetar secrets de Production em testes.
6. Não executar scripts de schema ou seed em Preview/Production. Alterações futuras de schema devem ser revisadas e executadas como operação separada com destino explícito.

**Critérios negativos obrigatórios:** Preview com host Production é recusado; Production com host diferente do esperado é recusado; ambiente Vercel divergente é recusado; configuração incompleta falha sem revelar valores; nenhuma tentativa de conexão ao host proibido ocorre.

### Gate 4 — validar deployment Preview isolado

Somente após os gates anteriores e autorização operacional:

1. Configurar apenas variáveis de Preview e criar/atualizar deployment Preview protegido; Production permanece sem alterações.
2. Validar que a inicialização informa o ambiente e o host esperado sem registrar a URL ou credenciais.
3. Fazer smoke test de leitura e escrita usando exclusivamente dados fictícios no Preview.
4. Provar o caso negativo substituindo, em configuração de teste controlada, a identidade esperada pelo host Production e confirmar bloqueio antes de qualquer conexão ou escrita.
5. Verificar que endpoints e rotas principais funcionam no Preview depois da separação. Não usar dados de clientes reais.
6. Guardar evidência não secreta: IDs de projeto/branch, resultado dos testes, horário e ambiente.

## 4. Recuperação e resposta a falhas

- Se Preview apontar para host inesperado, interromper tráfego de teste e revogar/rotacionar apenas as credenciais de Preview; não tocar em Production.
- Corrigir o escopo das variáveis de Preview e revalidar o bloqueio antes de habilitar usuários.
- Se houver perda de dados de homologação, restaurar somente no banco Preview isolado, após confirmar o destino e o ponto de recuperação. Nunca restaurar sobre Production.
- Se um deployment Preview falhar por configuração, manter Production no deployment/configuração atual e corrigir Preview em uma nova execução controlada.
- Se houver suspeita de conexão ou escrita em Production, interromper Preview e preservar logs sem expor segredos; o responsável deve avaliar auditoria e recuperação no provedor.

## 5. Critérios de conclusão da Etapa 06.1-D

- [ ] Projeto e branch Neon usados por Production confirmados pela conexão efetiva.
- [ ] Projeto/branch Preview independente identificado e sem custo inesperado.
- [ ] Política de backup e procedimento de recuperação registrados.
- [ ] Variáveis próprias de Preview configuradas sem alterar Production.
- [ ] Testes negativos comprovam que Preview não alcança host Production.
- [ ] Testes de smoke usam dados fictícios e passam em Preview protegido.
- [ ] Fluxos de schema/seed estão bloqueados fora do ambiente permitido.
- [ ] Nenhuma URL, senha, token ou dado pessoal foi gravado em evidências.

## 6. Estado atual e próximo passo

| Item | Estado |
|---|---|
| Guardas locais de ambiente e host | Implementadas anteriormente; dependem de revisão/validação desta etapa |
| Testes unitários com hosts fictícios | Já existem; não executados nesta preparação |
| Branch Neon com selo Production | `neon-blue-kite` / `main`, conforme painel mostrado |
| Destino efetivo da `DATABASE_URL` Production | **Não confirmado** |
| Banco Preview independente | Não criado |
| Variáveis Vercel alteradas | Não |
| Deploy, migration, seed ou restore | Não |

O próximo passo operacional é obter confirmação administrativa do destino efetivo de `DATABASE_URL` Production. Até essa confirmação, nenhum banco novo ou variável externa deve ser configurado. A publicação dos commits e o deploy permanecem fora do escopo desta etapa.
