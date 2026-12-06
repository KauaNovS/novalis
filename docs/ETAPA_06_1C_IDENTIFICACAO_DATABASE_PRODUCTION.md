# NOVALIS — Etapa 06.1-C: identificação segura do banco Production

**Executado em:** 05/12/2026, 14:11:04 (America/Sao_Paulo) / 17:11:04 UTC  
**Status:** **BLOQUEADO**  
**Escopo:** consulta somente leitura. Nenhum valor de conexão foi exibido ou gravado.

## 1. Repositório analisado

- Repositório: `KauaNovS/novalis`.
- Branch: `codex/novalis-incorporadoras-ui`.
- SHA: `d98f98a48b79d0ca58a8ef4fb256443bd8d9b6e5`.
- Working tree no início: 16 caminhos modificados ou não rastreados por etapas anteriores. Foram preservados; esta etapa adiciona somente este relatório.

## 2. Ferramentas e método

- PowerShell/Git para identificar branch, SHA, estado local, origem e disponibilidade da CLI.
- Vercel MCP autenticado, em consultas de leitura, para verificar escopo e metadados das variáveis.
- Neon MCP em leitura para consultar os endpoints e seus projetos, regiões e branches.
- Vercel CLI: não instalada neste ambiente.

A variável `DATABASE_URL` está configurada em Production. A consulta individual autorizada da variável no Vercel retornou `decrypted=false` e não forneceu o valor. A listagem anterior, com descriptografia desativada, também não revelou o valor.

Não usei `env pull`, não tentei ler em lote os outros segredos, não contornei as proteções e não salvei credenciais. Sem um método autorizado que forneça somente o hostname, a extração foi interrompida.

## 3. Endpoints Neon disponíveis

Os nomes de host abaixo são os metadados dos endpoints Neon consultados; não contêm usuário, senha ou parâmetros de conexão.

| Projeto | ID do projeto | Região | Branch / ID | Estado da branch | Host do endpoint | Estado do endpoint |
|---|---|---|---|---|---|---|
| `neon-blue-kite` | `bitter-cake-78773510` | `aws-us-east-1` | `main` / `br-nameless-base-aw803asj` | pronta | `ep-ancient-math-awdxrgpn.c-12.us-east-1.aws.neon.tech` | idle; habilitado |
| `novalis` | `fragrant-morning-31155214` | `aws-us-east-2` | `production` / `br-nameless-star-ay0847bb` | arquivada | `ep-square-resonance-ayju87u7.c-5.us-east-2.aws.neon.tech` | idle; habilitado |

## 4. Resultado da comparação

- Hostname de `DATABASE_URL` Production: **não obtido**.
- Comparação com os endpoints acima: **não realizada**, pois não há hostname de origem para comparar.
- Projeto Neon associado à `DATABASE_URL` Production: **não confirmado**.
- A existência de uma integração Neon no Vercel e dos dois projetos listados não permite presumir qual deles atende Production.

## 5. Limitações e preservação

- A API do Vercel manteve a variável protegida (`decrypted=false`).
- Após a autorização explícita do usuário, foi feita uma nova consulta direcionada somente ao registro `DATABASE_URL`; a API novamente retornou `decrypted=false`, sem hostname disponível (05/12/2026, 14:18:48 America/Sao_Paulo).
- A CLI Vercel não está instalada; nenhum comando foi instalado ou executado para contornar isso.
- A interface web da Vercel não está acessível neste chat. A opção de descriptografar a listagem inteira não foi usada, pois também leria outros segredos de Production sem necessidade.
- Não houve acesso ao conteúdo do banco, consulta SQL, migration, seed, alteração de variável, criação/exclusão de projeto ou branch, restauração, push, merge ou deploy.
- A Production permaneceu sem alterações.

## 6. Próximo passo recomendado

Uma pessoa autorizada no painel Vercel pode verificar o destino de `DATABASE_URL` em Production e informar **somente o hostname** ou o ID do projeto/branch associado. Não enviar a URL completa, usuário, senha, token nem parâmetros. Comparar esse dado com a tabela acima; se não corresponder a nenhum endpoint, identificar o destino correto com o administrador do provedor antes de alterar qualquer configuração.

Depois dessa confirmação, registrar o resultado e preparar um plano separado para Preview. Não publicar o código local enquanto a identidade dos bancos e os marcadores de ambiente não estiverem definidos.

**Classificação final: BLOQUEADO.** A variável existe, mas o acesso autorizado disponível não permite extrair seu hostname sem expor a credencial. Nenhuma alteração externa foi realizada.
