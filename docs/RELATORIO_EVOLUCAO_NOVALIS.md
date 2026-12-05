# Relatório de evolução NOVALIS

## Entregue nesta rodada

- Diagnóstico de estado real em `ESTADO_ATUAL_NOVALIS.md`.
- Mapa de personas em `MAPA_PERSONAS_NOVALIS.md`.
- Arquitetura preliminar de IAM e multi-tenant.
- Matriz inicial de permissões.
- Escopo do Console Administrativo Global.
- Benchmark documental com fontes oficiais.
- Plano incremental de implementação e critérios de saída.

## Decisões técnicas

- O modelo de acesso separa pessoa, organização, vínculo, cargo, perfil, permissão e escopo.
- O catálogo pode ser compartilhado por parceria; clientes e negociações continuam privados por organização/atribuição.
- A autorização é aplicada por registro no servidor. A interface não é fronteira de segurança.
- Migração de banco permanece bloqueada até identificar homologação, backup restaurável e migrações aplicadas.
- Nenhum valor de variável sensível foi consultado; nenhum deploy ou escrita no banco foi efetuado.

## Próxima fatia de código

Antes de implementar mudança de IAM estrutural, concluir a comparação de histórico e validar a conexão de homologação. Em seguida, criar testes de isolamento de um endpoint de leitura e um de mutação, escolhidos após mapear os helpers atuais. O primeiro ajuste funcional de baixo risco identificado é retirar `admin@demo.com` do formulário de upload e deixar a identidade vir exclusivamente da sessão autenticada, confirmando que a API já aplica esse comportamento.

## Limitações

Não foi possível comprovar neste levantamento se os dados TAG são os registros oficiais no banco remoto, se o banco de preview é isolado de produção, nem se há backup recente restaurável. A produção READY observada tem commit de agosto de 2026; o estado do domínio não foi testado com autenticação de usuário final. Os docs de arquitetura são propostas para revisão contra regras jurídicas e fluxo operacional real.

## Verificação local desta rodada

- `npm run test:unit`: 3 testes passaram, incluindo total oficial de 169 unidades e soma de enquadramentos 128 HIS, 24 permuta e 17 NR.
- `npm run typecheck`: passou.
- `npx prisma validate`: passou com URL PostgreSQL local fictícia apenas para validação do schema; nenhuma conexão foi aberta.
- `npm run lint`: passou sem erros, mantendo 293 avisos preexistentes.
- `npm run build` (Turbopack): bloqueado ao tentar criar junction do Prisma Client (Windows `Acesso negado`).
- `npx next build --webpack`: bloqueado por `EPERM` ao criar diretório de saída dentro de `.next`; não chegou a reportar erro de compilação TypeScript ou de página. A ACL dessa saída concede somente leitura ao processo isolado. Build precisa ser repetido num ambiente que permita gravar artefatos.

