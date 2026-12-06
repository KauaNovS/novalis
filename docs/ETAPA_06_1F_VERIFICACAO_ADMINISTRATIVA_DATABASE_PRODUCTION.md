# NOVALIS — Etapa 06.1-F: verificação administrativa de Production

**Data:** 05/12/2026  
**Modo:** auditoria somente leitura.  
**Resultado:** atividades A e B concluídas com metadados; origem do valor e destino real continuam não comprovados. Alternativa C preparada para revisão, não executada.

## 1. Objetivo

Determinar a origem administrativa da conexão usada pelo NOVALIS em Production sem revelar credenciais, alterar serviços externos ou presumir qual projeto Neon é o principal.

## 2. A — integração Neon na Vercel

### Evidências

- A Vercel lista uma integração de marketplace Neon no contexto do projeto NOVALIS.
- As variáveis fornecidas pela integração incluem `NOVALIS_DATABASE_URL`, `NOVALIS_DATABASE_URL_UNPOOLED`, `NOVALIS_PGHOST`, `NOVALIS_PGHOST_UNPOOLED`, `NOVALIS_PGUSER`, `NOVALIS_PGPASSWORD`, `NOVALIS_PGDATABASE`, `NOVALIS_NEON_PROJECT_ID`, variáveis `NOVALIS_POSTGRES_*` e variáveis de Neon Auth.
- Essas variáveis da integração têm escopo `Preview` e `Production` e apontam para a mesma configuração de integração Neon na Vercel.
- `DATABASE_URL` é um registro separado: escopo somente `Production`, tipo secreto, sem metadado de recurso/configuração Neon associado no registro da Vercel.
- A consulta individual solicitada para `DATABASE_URL` retornou `decrypted=false`; não foi possível obter o hostname sem revelar o valor.

### Interpretação

A Vercel confirma que a integração Neon fornece suas próprias variáveis para Preview e Production, mas os metadados não demonstram que a aplicação consome essas variáveis. O registro `DATABASE_URL` não está ligado administrativamente à configuração Neon pelos metadados disponíveis. Não há prova de que `DATABASE_URL` seja igual a `NOVALIS_DATABASE_URL` nem de que aponte ao mesmo projeto.

## 3. B — origem administrativa da variável manual

- A Vercel registra `DATABASE_URL` como criada pelo usuário **Kaua** em **29/08/2026 14:27:07 UTC** (11:27:07 no horário de São Paulo).
- O campo de comentário está vazio; não há nota sobre procedência, projeto Neon, branch ou responsável pela URL original.
- O repositório NOVALIS não contém outro hostname de conexão Production documentado. As ocorrências encontradas são URLs locais sintéticas para CI/testes ou os metadados registrados nos relatórios das etapas de auditoria.
- A autoria confirma quem cadastrou o valor na Vercel, mas não identifica de onde o valor foi copiado nem seu destino atual.
- A Vercel informa que valores do tipo Secret/Sensitive não podem ser lidos novamente após serem salvos; eles permanecem disponíveis em runtime e podem ser substituídos. [Documentação oficial da Vercel](https://vercel.com/docs/environment-variables/sensitive-environment-variables).

### Solicitação administrativa necessária

O usuário que cadastrou a variável, ou um administrador com acesso ao registro original, deve comparar o hostname localmente com os endpoints Neon e fornecer somente hostname e IDs do projeto/branch. A URL, usuário, senha, token e parâmetros não devem ser compartilhados.

## 4. Estado dos projetos Neon conhecidos

| Projeto | ID | Branch / ID | Evidência atual | Relação com a variável efetiva |
|---|---|---|---|---|
| `neon-blue-kite` | `bitter-cake-78773510` | `main` / `br-nameless-base-aw803asj` | Branch aparece com selo Production; hostname pooled visível no Connect | Não confirmada |
| `novalis` | `fragrant-morning-31155214` | `production` / `br-nameless-star-ay0847bb` | Projeto identificado; branch estava arquivada na consulta anterior | Não confirmada |

O selo Production no Neon descreve a associação do branch mostrada pelo provedor; isoladamente, não prova o alvo da variável manual da Vercel.

## 5. C — alternativa de verificação em runtime, preparada para revisão

Se o registro original não for recuperável, a alternativa técnica é uma verificação temporária e autenticada que use **o Prisma singleton já utilizado pela aplicação**, sem abrir uma conexão a partir de outra URL:

1. Executar apenas em Node runtime, depois de carregar o Prisma singleton da aplicação.
2. Fazer uma consulta fixa e somente leitura pelo Prisma, por exemplo `SELECT current_database() AS database_name, inet_server_addr()::text AS server_ip`.
3. Derivar o hostname com `new URL(process.env.DATABASE_URL).hostname` no servidor, sem devolver nem registrar a URL, usuário, senha ou parâmetros.
4. Retornar exclusivamente hostname, nome do banco e IP do servidor; omitir usuário/role, dados de tabelas e qualquer conteúdo do banco.
5. Mapear o hostname ao endpoint Neon e obter projeto/branch pelos metadados do endpoint. O IP do servidor, sozinho, não identifica o projeto ou a branch.
6. Proteger a execução com a autenticação administrativa já existente, restringir a uma chamada controlada, usar `Cache-Control: no-store` e garantir que logs não gravem resposta nem URL.
7. Remover a rota após coletar evidência não secreta e registrar somente os IDs e o resultado da comparação.

### Bloqueios e riscos antes de qualquer execução

- Essa alternativa ainda exige revisão e autorização própria antes de modificar código ou publicar qualquer deployment.
- O Prisma web atual valida marcadores de ambiente/host antes de instanciar o cliente. A auditoria anterior encontrou esses marcadores ausentes na Vercel; publicar o código local sem resolver isso pode interromper rotas que dependem do banco. **Não adicionar marcadores agora**, pois isso alteraria Production.
- Uma consulta de identidade pode iniciar o compute Neon e consumir quota. Verificar custo/consumo antes de executar.
- Não usar uma rota pública sem autenticação nem criar endpoint persistente de diagnóstico.
- Não executar essa verificação nesta etapa: nenhum runtime foi consultado ou alterado.

## 6. Evidência de código

- `prisma/schema.prisma` define a fonte de dados PostgreSQL diretamente por `env("DATABASE_URL")`.
- `src/lib/prisma.ts` valida o ambiente e só então instancia o singleton `PrismaClient`.
- O backend também exige validação de ambiente antes de importar o router que cria outro `PrismaClient`.
- O endpoint `/health` existente do backend informa apenas saúde do processo; ele não verifica a identidade do banco.
- O repo contém cópias da regra de identidade na aplicação web e no backend; mantê-las coerentes é parte da revisão técnica futura, mas não foi alterado nesta etapa.

## 7. Critérios e decisão

| Critério do Gate 0 | Estado |
|---|---|
| Hostname efetivo identificado | **Pendente** |
| Projeto Neon correspondente | **Pendente** |
| Branch correspondente | **Pendente** |
| Evidência da origem da conexão | Parcial: criador e data da variável conhecidos; origem do valor ausente |
| Correspondência documentada entre Production e Neon | **Não comprovada** |

**Gate 0 continua BLOQUEADO.** Não criar Preview, alterar variáveis, restaurar dados, publicar ou fazer deploy até que o administrador compare localmente o destino efetivo, ou até que uma alternativa de runtime seja revisada e autorizada em etapa própria.

## 8. Ações realizadas e não realizadas

- Realizadas: leitura de metadados sem descriptografia, inspeção read-only do código e documentação da alternativa técnica.
- Não realizadas: revelação de segredos, exportação de ambiente, alteração de Vercel/Neon, consulta SQL, criação de rota, execução de runtime, migração, seed, restore, publicação ou deploy.
