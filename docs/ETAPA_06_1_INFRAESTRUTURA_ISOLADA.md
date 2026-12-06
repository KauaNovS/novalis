# NOVALIS — Etapa 06.1: isolamento de ambientes e recuperação de dados

**Data da verificação:** 05/12/2026  
**Branch local:** `codex/novalis-incorporadoras-ui`  
**HEAD observado:** `d98f98a`  
**Escopo:** diagnóstico e barreiras locais. Nenhuma conexão com banco real, mudança de variável externa, restauração, migração ou deploy foi executada.

## Resumo executivo

A auditoria anterior identificou um fallback de `DATABASE_URL` para `NOVALIS_DATABASE_URL`. Esse fallback foi removido e os pontos de inicialização do Prisma passaram a exigir identidade explícita do ambiente e do host esperado. Scripts de alteração do schema e seed também foram fechados para exigir banco de desenvolvimento e autorização temporária explícita.

O isolamento externo, contudo, **ainda não está comprovado**. Não foi possível identificar os IDs de bancos/branches diretamente no provedor Neon nem verificar backups e restauração. Portanto, Preview não deve ser considerado homologação segura até que receba credenciais próprias para um banco comprovadamente independente e passe pelo teste de isolamento.

## 1. Estado encontrado

- Repositório GitHub: `KauaNovS/novalis`.
- Produção Vercel observada na auditoria: `b86380a` (branch `main`).
- Preview observado: `79ef70c` (branch `codex/novalis-incorporadoras-ui`).
- A branch local está quatro commits à frente da referência remota observada; os commits não foram publicados nesta etapa.
- Projeto Vercel: `novalis`.
- A Vercel apresenta integração de banco Neon e variáveis relacionadas ao banco. Os nomes e escopos foram inspecionados sem revelar valores secretos.
- `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET` e `NEXT_PUBLIC_APP_URL` foram observadas somente em Production. Variáveis `NOVALIS_*`, incluindo nomes de conexão, foram observadas em Preview e Production.
- Não foi possível confirmar a que projeto, branch ou banco real cada variável `NOVALIS_*` corresponde. A existência de nomes de variável não prova que os bancos sejam distintos.
- A integração mostrava metadados de plano inconsistentes entre Vercel e provedor. Não se confirmou o plano efetivo, custo, limite, retenção ou recurso de recuperação; nenhum plano foi alterado ou contratado.
- Não foi encontrada configuração local de conexão nos arquivos `.env.local` ou equivalente do worktree. `.env.example` contém apenas exemplo local.
- O schema Prisma usa PostgreSQL e `DATABASE_URL`; `DIRECT_URL` não está declarado como `directUrl` no datasource atual.
- Há dois pontos de inicialização Prisma: aplicação web (`src/lib/prisma.ts`) e API (`backend/src/modules/api/intelligenceRoutes.ts`).
- A CI usa valores locais fictícios para validações; os serviços temporários de banco aparecem apenas no job de testes. A CI não comprova o isolamento dos bancos Vercel.

## 2. Mapeamento e identidade dos ambientes

| Ambiente | Situação observada | Banco comprovado? | Recomendação |
|---|---|---:|---|
| Development | Ainda depende de configuração local pelo desenvolvedor; não há `.env.local` no worktree | Não | Banco local descartável ou projeto exclusivo de desenvolvimento e dados fictícios |
| Preview / homologação | Variáveis de integração `NOVALIS_*` existem em Preview; banco/branch de destino não foi identificado | **Não** | Banco independente e credenciais próprias; remover Preview do escopo de credenciais compartilhadas somente após validar substituição |
| Production | Variáveis próprias observadas em Production; nenhum acesso ou alteração realizado | Não revalidado por conexão | Preservar valores atuais e restringir mudanças à janela de manutenção aprovada |

## 3. Alterações locais para isolamento

- Removido o fallback silencioso para `NOVALIS_DATABASE_URL` no Prisma web. O código passa a exigir `DATABASE_URL`.
- Criada validação compartilhada para exigir `NOVALIS_DATABASE_ENVIRONMENT`, host esperado e host de produção; verifica também a correspondência com `VERCEL_ENV` quando disponível. A mensagem de erro não revela URLs ou credenciais.
- O backend valida a identidade do banco antes de importar o router cuja inicialização cria `PrismaClient`.
- `db:push` e `migrate dev` passam por wrapper que só permite ambiente `development` e requer `NOVALIS_ALLOW_SCHEMA_CHANGES=true` para aquela execução.
- O seed de demonstração também só inicia em Development com identidade consistente.
- `.env.example` e CI receberam marcadores de ambiente fictícios; nenhum segredo real foi adicionado.
- A CI não recebe credenciais de produção e usa host de produção `.invalid` somente para testar a regra de identidade.

### Variáveis necessárias

Cada ambiente deverá ter sua própria configuração, sem copiar valores entre escopos:

| Variável | Development | Preview | Production |
|---|---|---|---|
| `DATABASE_URL` | conexão exclusiva de desenvolvimento | conexão exclusiva de homologação | conexão atual de produção |
| `NOVALIS_DATABASE_ENVIRONMENT` | `development` | `preview` | `production` |
| `NOVALIS_DATABASE_EXPECTED_HOST` | host exato do banco de desenvolvimento | host exato do banco de homologação | host exato do banco de produção |
| `NOVALIS_PRODUCTION_DATABASE_HOST` | host de produção, sem credenciais | host de produção, sem credenciais | mesmo host de produção |
| `VERCEL_ENV` | não aplicável localmente | disponibilizar valor `preview` | disponibilizar valor `production` |

`DIRECT_URL` não é requisito do schema atual. Caso passe a ser necessário para operações administrativas, deve ser configurado separadamente por ambiente e revisto antes de uso; nunca deve funcionar como fallback da aplicação.

## 4. Arquitetura recomendada

1. Development usa uma base local descartável ou projeto exclusivo, com registros fictícios.
2. Preview usa projeto Neon separado da produção e credenciais exclusivas de homologação. Preferir separação por projeto, e não apenas uma variável com nome diferente ou uma branch cujo isolamento ainda não foi verificado.
3. Production mantém a conexão e as variáveis existentes sem mudanças durante esta etapa.
4. Habilitar `VERCEL_ENV` para que Preview/Production comparem automaticamente o ambiente declarado.
5. Restringir credenciais e escopo Preview das variáveis compartilhadas `NOVALIS_*` somente depois de cadastrar e testar as variáveis próprias de homologação.
6. Não executar schema changes ou seed em builds/deploys. Alterações de schema devem ser uma operação separada, revisada e dirigida ao ambiente explícito.

Referências operacionais: [variáveis de ambiente na Vercel](https://vercel.com/docs/environment-variables) e [ambientes de deploy na Vercel](https://vercel.com/docs/deployments/environments).

## 5. Backup e restauração

**Resultado da verificação:** não validado. Não foi possível acessar o painel/identificador do projeto de banco para confirmar política, retenção, PITR, custo ou ponto de recuperação. Não foi criado ou restaurado um banco. Não existe evidência de restauração nesta etapa.

### Procedimento a executar após identificar o banco de origem

1. Confirmar com o administrador do provedor o projeto, região, plano, janela de backup, retenção, PITR e eventual custo.
2. Criar ou designar um projeto Preview independente, sem alterar Production. Parar se houver cobrança, upgrade ou impacto financeiro não aprovado pelo responsável da conta.
3. Restaurar snapshot/PITR exclusivamente para o projeto de homologação vazio e independente; nunca sobrescrever Production.
4. Confirmar host e identificadores do destino antes de conectar qualquer aplicação.
5. Se uma cópia de dados reais for necessária, anonimizar dados pessoais e credenciais antes de permitir acesso de usuários de teste.
6. Verificar conectividade, tabelas, relações, contagens agregadas, integridade referencial e estado das migrations Prisma. Não registrar dados pessoais ou strings de conexão no relatório.
7. Implantar Preview com variáveis de Preview, validar health/API e executar teste negativo de host, garantindo que um host de Production seja recusado.
8. Guardar evidência não secreta: IDs dos projetos/branches de origem e destino, horário, resultado dos checks e aprovação operacional.

## 6. Testes realizados e evidências

- Testes unitários do guard de ambiente: 7 novos casos aprovados; suíte web: 15/15 aprovados.
- Lint web aprovado.
- Testes do backend aprovados (2 arquivos / 2 testes), type-check e lint aprovados.
- Build do backend aprovado.
- Build Next.js concluído com marcadores fictícios e URL local fictícia; nenhuma conexão de banco foi feita.
- Validação do schema Prisma aprovada com URL sintética.
- `db:push`, seed e `migrate dev` sem os marcadores necessários foram recusados antes de invocar operação no banco.
- Não houve execução de migração, `db push`, seed, consulta ou alteração de registros em banco real.
- Não houve mudança de variáveis Vercel, configuração Neon, GitHub, push, merge ou deploy.

## 7. Classificação dos critérios

| Critério | Estado |
|---|---|
| Ausência de fallback para `NOVALIS_DATABASE_URL` no Prisma web | CONCLUÍDO E VALIDADO |
| Validação explícita no Prisma web e backend | IMPLEMENTADO, MAS NÃO VALIDADO em Preview real |
| Scripts de schema/seed bloqueados fora de Development | CONCLUÍDO E VALIDADO com ambiente sintético |
| CI sem segredo de produção | CONCLUÍDO E VALIDADO por inspeção da configuração |
| Banco independente para homologação | BLOQUEADO POR INFRAESTRUTURA |
| Credenciais próprias para Preview | BLOQUEADO POR INFRAESTRUTURA |
| Identificação inequívoca dos projetos/branches de banco | BLOQUEADO POR INFRAESTRUTURA |
| Política, retenção e custo dos backups | BLOQUEADO POR INFRAESTRUTURA |
| Restauração de backup em base isolada | NÃO IMPLEMENTADO |
| Integridade da base restaurada e migrations aplicadas | NÃO IMPLEMENTADO |
| Funcionamento da aplicação em Preview após a segregação | NÃO IMPLEMENTADO |
| Teste end-to-end que prova que Preview não conecta em Production | IMPLEMENTADO, MAS NÃO VALIDADO; depende do banco Preview e deploy protegido |

## 8. Riscos e aprovações pendentes

- Até comprovar o destino da conexão, Preview deve ser tratado como potencialmente conectado a dados de Production. Evitar operações de escrita nele.
- A proteção adicionada exige marcadores de ambiente e host. Antes de publicar código que as execute em Vercel, primeiro configurar e validar esses marcadores em cada escopo; senão, as rotas que usam Prisma falharão de forma fechada.
- A integração Neon aparece nos metadados, mas não há evidência suficiente de qual projeto ou branch alimenta cada escopo. O plano/limites também não foram confirmados.
- Backups e recuperação continuam sem evidência operacional.
- Os quatro commits não foram publicados. O deploy final pedido anteriormente permanece para depois da validação completa e não pertence à Etapa 06.1.

### Plano externo para aprovação antes de executar

1. Administrador identifica o projeto/branch Neon atual de Production e a política de backup sem expor segredo.
2. Confirmar um projeto Neon separado para Preview, dentro do plano existente e sem custos/upgrade. Se isso não puder ser comprovado, parar e apresentar opções ao responsável da conta.
3. Criar variáveis de Preview usando somente o host/credencial isolados; manter Production intacta. Não remover variáveis antes de testar a troca.
4. Fazer Preview protegido, provar recusa quando o host não corresponde e validar apenas dados fictícios/anonimizados.
5. Restaurar um backup apenas na base isolada, verificar estrutura/integridade e registrar evidências.
6. Só então revisar critérios de conclusão e preparar, em etapa posterior, publicação e deploy.

**Nenhuma alteração externa ou ação com possível custo foi realizada.**
