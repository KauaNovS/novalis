# NOVALIS — Etapa 06.1-B: diagnóstico Neon e Vercel

**Verificado em:** 05/12/2026  
**Modo:** somente leitura. Nenhuma variável, banco, plano ou deploy foi alterado.  
**Base anterior:** [Etapa 06.1 — infraestrutura isolada](./ETAPA_06_1_INFRAESTRUTURA_ISOLADA.md)

## Decisão

# BLOQUEADO POR ACESSO

Vercel e Neon estão conectados para leitura. Foram identificadas duas organizações Free e dois projetos Neon. A configuração de integração do Vercel não lista os IDs de projetos associados às variáveis. A API do Vercel não liberou o valor protegido de `DATABASE_URL` (retornou `decrypted=false`), portanto o destino de Production não pôde ser confirmado.

Há caminho sem custo aparente para isolamento: a organização Neon gerenciada pela Vercel está no Free e contém um projeto, enquanto o plano Free público permite até 100 projetos. Um projeto exclusivo para Preview cabe no limite de quantidade observado, respeitando as demais cotas e sem selecionar plano pago. Não criei projeto nem alterei configuração nesta fase somente leitura.

## 1. Projetos e bancos identificados

| Serviço | Identificação observada | O que isso comprova |
|---|---|---|
| Projeto Vercel | `novalis` — ID `prj_Nw2I5Wc8u5UVPBrihqESpIEZtFuV` | Projeto Next.js no time Kaua |
| Integração Vercel | Neon — configuração `icfg_8zYVqaD99k8GEF0Ks8iLNuxI` | Há uma configuração de integração Neon associada às variáveis do projeto |
| Organização Neon gerenciada pela Vercel | `Vercel: Kaua's projects` — `org-noisy-waterfall-75682084`, plano Free | Um projeto listado: `neon-blue-kite` |
| Projeto `neon-blue-kite` | `bitter-cake-78773510`, região `aws-us-east-1` | Branch `main` (`br-nameless-base-aw803asj`) pronta; cerca de 32 MiB lógicos; sem snapshots e sem agenda de snapshots |
| Organização Neon pessoal | `Kauã` — `org-orange-dust-18911366`, plano Free | Um projeto listado: `novalis` |
| Projeto `novalis` | `fragrant-morning-31155214`, região `aws-us-east-2` | Branch padrão `production` (`br-nameless-star-ay0847bb`) arquivada desde 31/08/2026; cerca de 32 MiB lógicos; sem snapshots e sem agenda |
| Identificador de projeto nas variáveis | `NOVALIS_NEON_PROJECT_ID` existe em Preview e Production | Valor protegido; configuração Vercel não lista seu projeto associado |

**Destino de `DATABASE_URL` em Production:** não confirmado. A configuração Neon é a mesma para variáveis `NOVALIS_*` em Preview e Production, e `neon-blue-kite` é o candidato mais provável para elas por estar na organização gerenciada pela Vercel. Isso é uma inferência, não um vínculo provado; não se pode concluir que Preview e Production usem bancos diferentes.

## 2. Vercel: escopos observados

Os valores secretos foram mantidos protegidos. Foram consultados apenas nomes, ambientes e identificadores não secretos da configuração.

| Variável/configuração | Development | Preview | Production | Nota |
|---|---:|---:|---:|---|
| `DATABASE_URL` do projeto | Não configurada | Não configurada | Configurada | API manteve valor protegido (`decrypted=false`); destino desconhecido |
| `DIRECT_URL` | Não configurada | Não configurada | Configurada | O schema Prisma atual não usa `directUrl` |
| `JWT_SECRET` e `NEXT_PUBLIC_APP_URL` | Não configuradas | Não configuradas | Configuradas | Não são identidade do banco |
| Variáveis de integração `NOVALIS_*` | Não configuradas | Configuradas | Configuradas | Incluem os nomes de URL, host, usuário, senha e ID Neon; todas apontam à mesma configuração de integração Vercel |
| Marcadores exigidos pelo código da Etapa 06.1 | Não configurados | Não configurados | Não configurados | Ausentes em todos os escopos: `NOVALIS_DATABASE_ENVIRONMENT`, `NOVALIS_DATABASE_EXPECTED_HOST`, `NOVALIS_PRODUCTION_DATABASE_HOST` |

As variáveis de integração `NOVALIS_DATABASE_URL`, `NOVALIS_DATABASE_URL_UNPOOLED`, `NOVALIS_NEON_PROJECT_ID`, nomes de host (`NOVALIS_PGHOST`, `NOVALIS_POSTGRES_HOST` e variantes unpooled) e os nomes `NOVALIS_POSTGRES_*`/`NOVALIS_PG*` de conexão, usuário e senha aparecem em Preview e Production, associados à mesma configuração Neon do Vercel. Os valores permaneceram protegidos.

Não encontrei nenhuma variável com destino Development no projeto Vercel. O desenvolvimento local deve ser configurado à parte, conforme `.env.example`.

### Deploys observados

- Production: implantação `READY`, branch `main`, commit `b86380a`.
- Preview: implantação `READY`, branch `codex/novalis-incorporadoras-ui`, commit `79ef70c`; a API retornou `target: null`, apesar do filtro Preview.
- O código local da Etapa 06.1 está depois desses commits e não foi publicado.
- O projeto informa proteção SSO em todos os domínios Vercel, exceto domínios personalizados. Nenhum deploy foi iniciado nesta verificação.

## 3. Compatibilidade do código e risco de publicação

O código local exige `DATABASE_URL`, `NOVALIS_DATABASE_ENVIRONMENT`, `NOVALIS_DATABASE_EXPECTED_HOST` e `NOVALIS_PRODUCTION_DATABASE_HOST` para inicializar o Prisma; a API faz a validação antes de importar a rota que cria seu Prisma Client.

Os três marcadores não existem na Vercel hoje. `DATABASE_URL` está ausente de Preview. Assim, **publicar o código local como está sem configurar os escopos primeiro causa falha segura nas rotas que inicializam Prisma** — em Preview por falta de conexão explícita e, em Production, pelos marcadores ausentes. O efeito esperado é indisponibilidade das funcionalidades dependentes do Prisma, não fallback para a integração.

As variáveis `NOVALIS_*` não são substitutas aceitas pelo código. `DIRECT_URL` só em Production não resolve o requisito. A Production atual permaneceu sem qualquer alteração.

## 4. Plano gratuito público e limites

Na documentação pública atual, Neon apresenta o Free como **US$ 0/mês**, sem cartão de crédito, com 100 projetos, 10 branches por projeto, 100 CU-horas por projeto/mês, até 2 CU, 1 GB de Postgres por projeto e 20 GB totais entre projetos. As duas organizações observadas estão no plano Free; a organização gerenciada pela Vercel tem um projeto, então há margem no limite de quantidade. A Neon informa que, quando limites gratuitos são atingidos, recursos podem ser suspensos/restritos até a renovação, sem cobrança de overage no Free. A homologação pode ser planejada sem custo se não houver upgrade e as cotas forem respeitadas. [Limites oficiais do Free](https://github.com/neondatabase/website/blob/main/content/faqs/free-plan-limits-and-quotas.md) · [Preços da Neon](https://neon.com/pricing)

O metadado da integração Vercel também informa Free, mas suas descrições divergem sobre armazenamento (0,5 GB versus 1 GB). A documentação oficial atual informa 1 GB por projeto. O Free suspende/restringe recursos ao atingir cotas em vez de cobrar excedentes; não selecionar plano pago. A utilização atual foi consultada para os projetos listados, mas a resposta não permite provar qual deles recebe `DATABASE_URL` de Production.

O projeto ativo da organização Vercel tem uma branch e aproximadamente 32 MiB de dados; a consulta mensal mostrou cerca de 46 minutos de atividade, 701 segundos de compute e aproximadamente 69 KB de transferência. O projeto pessoal `novalis` tem branch arquivada, cerca de 32 MiB e sem atividade no período consultado. Isso deixa margem aparente no Free, mas não garante o consumo futuro.

## 5. Backup, retenção e restauração

Os dois projetos identificados informam histórico de **6 horas**. A listagem de snapshots retornou zero para ambos e a agenda de snapshots está vazia. A documentação pública atual descreve no Free PITR de até 6 horas, limitado a 1 GB de histórico, e um snapshot manual disponível; isso descreve a capacidade do plano, não um backup criado ou programado para estes projetos. [Limites atuais do Free](https://github.com/neondatabase/website/blob/main/content/faqs/free-plan-limits-and-quotas.md) · [Janela de histórico](https://github.com/neondatabase/website/blob/main/content/docs/postgres/backup-restore/history-window.md)

O procedimento de restauração da Neon substitui os dados e schema de todos os bancos da branch selecionada e interrompe conexões temporariamente; a Neon cria uma branch com o estado anterior como proteção contra erro. Por ser operação destrutiva para a branch alvo, a recuperação desta etapa deve ocorrer somente em uma branch/projeto de homologação, nunca em Production. [Restauração instantânea](https://github.com/neondatabase/website/blob/main/content/docs/postgres/backup-restore/branch-restore.md)

**Nenhum backup foi inspecionado ou restaurado. Nenhum snapshot foi criado.** Uma janela PITR de seis horas é recuperação de curto prazo e não equivale, por si só, a uma cópia independente de produção para homologação.

Na configuração lida, `neon-blue-kite` tem allowlist de IP vazia, conexões públicas não bloqueadas e branch `main` sem proteção. Isso não prova exposição de credenciais, mas indica ausência de restrição por allowlist no projeto consultado. Registrar para revisão posterior; nenhuma configuração foi alterada.

## 6. Arquitetura e configuração planejadas

| Ambiente | Banco e dados | Escopo/configuração necessária |
|---|---|---|
| Development | Banco local ou projeto próprio; dados sintéticos | `DATABASE_URL` exclusivo, `NOVALIS_DATABASE_ENVIRONMENT=development`, host esperado e host de Production como identificador de bloqueio |
| Preview | Projeto Neon independente; dados sintéticos ou anonimizados | `DATABASE_URL` exclusivo de Preview, `NOVALIS_DATABASE_ENVIRONMENT=preview`, host esperado, host de Production e `VERCEL_ENV=preview` |
| Production | Banco atual e dados reais, preservados | Antes de publicar o guard, planejar adição dos três marcadores com o host real confirmado; `NOVALIS_DATABASE_ENVIRONMENT=production`; não alterar conexão existente sem janela/plano próprio |

Recomendação: separar Preview em **outro projeto Neon**, não apenas criar nomes de variáveis novos. Uma branch de um banco de produção ainda conteria os dados copiados de Production; não atende o requisito de homologação com dados sintéticos/anonimizados sem sanitização. Não remover a integração atual nem alterar os seus escopos até Preview alternativo ter sido criado, validado e implantado de modo protegido.

`DIRECT_URL` permanece fora da configuração Prisma atual. Não deve ser usado como fallback. Se for adotado para migrations, cada ambiente deve receber endpoint próprio e passar por revisão separada.

## 7. Próximos passos e aprovações

1. Confirmar o projeto/host associado a `DATABASE_URL` de Production. O valor permanece protegido e não foi exibido.
2. Criar, em etapa autorizada futura, um projeto Neon isolado para Preview no plano Free, sem upgrade, e carregar apenas dados sintéticos/anonimizados.
3. Se a conta permitir o projeto gratuito sem custos inesperados, apresentar os IDs não secretos e o plano de provisionamento ao responsável antes de criar projeto ou branch.
4. Depois de autorização específica, configurar somente Preview com `DATABASE_URL` e marcadores apontando para o projeto independente. Manter Production intacta.
5. Fazer deploy Preview isolado, validar host esperado e confirmar que o host Production é recusado. Usar dados sintéticos/anonimizados.
6. Somente após essa prova, preparar a restauração em destino isolado e documentar a integridade. Nenhuma dessas operações foi feita agora.
7. Configurar os marcadores de Production em uma etapa própria, com valores verificados e plano de retorno, antes de publicar o código guardião em Production.

## 8. O que falta para sair do bloqueio

- Confirmar qual host/projeto alimenta `DATABASE_URL` de Production; Vercel não revelou o valor protegido nem um vínculo alternativo.
- Criar projeto independente de Preview dentro do Free, sem upgrade ou pagamento, em etapa autorizada.
- Configurar e validar as variáveis exclusivas de Preview; os três marcadores do guard estão ausentes em todos os escopos Vercel.
- Validar recuperação em destino isolado; nenhum dos dois projetos tem snapshots ou agenda observados.
- Autorização específica para uma futura configuração externa Preview após apresentar o projeto/custo confirmado.

**Conclusão:** **BLOQUEADO POR ACESSO** para afirmar o isolamento. Há caminho Free com margem observada para um projeto Preview independente, mas o destino de `DATABASE_URL` Production não pôde ser mapeado sem o valor protegido. A produção está preservada. Nenhum banco, snapshot, variável ou deploy foi alterado.
