# NOVALIS — Etapa 06.1-E: auditoria da conexão Production

**Data:** 05/12/2026  
**Escopo:** leitura de metadados administrativos; nenhum segredo foi revelado ou registrado.  
**Resultado do Gate 0:** **BLOQUEADO — destino efetivo de `DATABASE_URL` não comprovado.**

## 1. Pergunta da auditoria

Qual projeto Neon e qual branch são efetivamente usados pela variável `DATABASE_URL` no ambiente Production do projeto NOVALIS na Vercel?

## 2. Evidência coletada na Vercel

- Projeto: `novalis`.
- A variável `DATABASE_URL` existe com escopo somente `Production` e visibilidade secreta.
- Uma consulta direcionada somente a essa variável retornou `decrypted=false`; nenhum hostname foi disponibilizado.
- A listagem de variáveis sem descriptografia confirmou que as variáveis da integração Neon (`NOVALIS_DATABASE_URL`, `NOVALIS_PGHOST`, `NOVALIS_NEON_PROJECT_ID` e outras) abrangem `Production` e `Preview` e estão vinculadas a uma configuração de integração Neon.
- A variável manual `DATABASE_URL` não apresenta metadados que indiquem projeto/branch Neon. A presença da integração ou de variáveis com prefixo `NOVALIS_` não comprova o conteúdo da `DATABASE_URL` manual.
- Não foi solicitada nem executada a descriptografia em lote de segredos. Não houve exportação de ambiente, instalação da CLI ou tentativa de contornar o segredo.

## 3. Evidência coletada no Neon

| Projeto | ID do projeto | Branch / ID | Evidência disponível | Relação com `DATABASE_URL` da Vercel |
|---|---|---|---|---|
| `neon-blue-kite` | `bitter-cake-78773510` | `main` / `br-nameless-base-aw803asj` | Neon Console mostra o selo `Production`; a tela Connect exibiu o endpoint pooled `ep-ancient-math-awdxrgpn-pooler.c-12.us-east-1.aws.neon.tech` | **Não comprovada** |
| `novalis` | `fragrant-morning-31155214` | `production` / `br-nameless-star-ay0847bb` | Projeto e branch aparecem nos metadados Neon; branch estava arquivada na auditoria anterior | **Não comprovada** |

O hostname visível no Connect pertence à tela do projeto selecionado no Neon; não foi extraído da variável Production da Vercel. Portanto, não pode ser usado como prova do destino efetivo da aplicação.

## 4. Comparação e conclusão

- Hostname da `DATABASE_URL` em Production: **não obtido**.
- Correspondência com `neon-blue-kite/main`: **não confirmada**.
- Correspondência com `novalis/production`: **não confirmada**.
- Projeto/branch efetivamente consultados pela aplicação: **indeterminados com as evidências disponíveis**.
- Gate 0: **BLOQUEADO**. Não avançar para provisionar Preview nem alterar variáveis.

O selo Production no Neon identifica a associação do branch naquela integração, mas não demonstra que a variável manual `DATABASE_URL` usada pelo Prisma aponta para ela. As variáveis automáticas da integração e a variável manual são registros distintos.

## 5. Próximo procedimento administrativo seguro

Uma pessoa administradora deve obter a identidade do destino efetivo sem compartilhar a credencial. Como a Vercel mantém a variável salva como segredo somente para escrita e a consulta administrativa disponível não a descriptografou, as opções seguras são:

1. Verificar no painel da integração Neon/Vercel o projeto e branch associados ao recurso e confirmar que a aplicação usa a variável de conexão gerada pela mesma integração; ou
2. Solicitar ao administrador responsável pelo cadastro original de `DATABASE_URL` que compare localmente o hostname salvo com os endpoints Neon, informando somente hostname ou IDs do projeto/branch; ou
3. Planejar uma verificação de identidade em runtime que retorne exclusivamente host/IDs não secretos, revisada e aprovada antes de qualquer deployment. Essa verificação exigiria uma etapa própria e não foi implementada nem publicada nesta auditoria.

Se nenhuma dessas opções puder fornecer evidência da conexão efetivamente usada, manter o Gate 0 bloqueado. Não escolher um projeto por nome, selo, atividade recente ou região.

## 6. Ações não realizadas

- Nenhuma variável Vercel foi criada, editada, removida ou revelada.
- Nenhum projeto, branch, endpoint, credencial ou banco Neon foi criado, alterado ou excluído.
- Nenhuma consulta SQL, migration, seed, restauração, push, merge ou deploy foi executado.
- Nenhum backup ou dado de Production foi acessado.

**Conclusão:** há evidência de um branch Neon marcado como Production, mas falta prova de que a `DATABASE_URL` efetiva da aplicação aponta para esse branch. A Etapa 06.2 permanece bloqueada até a confirmação administrativa da conexão real.
