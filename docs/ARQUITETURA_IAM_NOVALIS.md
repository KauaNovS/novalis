# Arquitetura de identidade e acesso do NOVALIS

## Conceitos que não devem ser colapsados

- **Pessoa/usuário:** conta de autenticação associada a identidade verificada.
- **Organização:** imobiliária, incorporadora, construtora ou operação da plataforma.
- **Vínculo:** associação pessoa-organização, com estado, datas, equipe, cargo e escopo.
- **Cargo:** função de negócio (ex.: gerente de parcerias, SDR, corretor).
- **Perfil:** conjunto nomeado de permissões para uma experiência de produto.
- **Permissão:** operação atômica (ex.: `project.read`, `unit.price.publish`).
- **Escopo:** recursos autorizados (organização, equipe, projeto, carteira ou registro próprio).
- **Parceria:** concessão entre organizações para projeto/recurso específico, com validade e permissões.

## Contexto de autorização

Cada requisição protegida deve construir contexto no servidor a partir da sessão autenticada e consultar vínculo ativo, organização ativa, escopo e permissão necessária. Identificadores de organização/projeto enviados pelo navegador são seletores, não prova de autorização. A API deve validar propriedade ou concessão para cada registro antes de ler ou alterar dados.

## Administração global

O console global deve usar um domínio de rotas e layout próprio. Acesso administrativo requer permissão global separada, MFA, motivo para operações sensíveis, confirmação para suspensão/alteração de plano e auditoria imutável. Suporte/impersonação deve ser temporário, explícito, observável e revogável; não deve reaproveitar silenciosamente a identidade do usuário final.

## Modelo de permissão sugerido

`subject + permission + resource scope + conditions + decision`.

Exemplos de condições: vínculo ativo; convite aceito; parceria não expirada; projeto publicado; unidade pertence ao projeto acessível; usuário atribuído ao cliente; ação dentro do nível de aprovação. Roles podem agrupar permissões, mas a regra final é avaliada por recurso e contexto.

## Segurança e privacidade

- Negar por padrão e autorizar no servidor em cada API/Server Action.
- Separar autenticação de autorização; token válido não significa acesso ao registro.
- Proteger credenciais com hash apropriado; validar token de recuperação de uso único e curta duração.
- Verificar e-mail/telefone com desafios com expiração, limites e invalidação ao alterar dado.
- Minimizar documentos pessoais; guardar finalidade, consentimento/base aplicável, retenção e trilha de acesso.
- Redigir tokens e dados pessoais de logs; rate limit em login, recuperação e verificação.
- Testes negativos de IDOR/cross-tenant são critério de aceite.

## Caminho de implantação

1. Inventariar as regras e os dados atuais (`User`, `Team`, `Organization`, `PartnerCompany`, `PartnerProject`).
2. Criar matriz de permissões e funções de política puras, testadas.
3. Centralizar contexto/autorização em serviços compartilhados; remover decisões divergentes de cada tela.
4. Adicionar vínculo e escopo sem apagar campos legados; backfill auditável em homologação.
5. Migrar rotas em fatias, com telemetria de negações e comparação controlada.
6. Ativar restrições do banco (e RLS se apropriado ao runtime escolhido) somente após teste de conexões e papéis.
7. Remover legado após janela de compatibilidade e backup validado.

## Achados confirmados na revisão estática independente

- `GET /api/projects`, detalhe de projeto, `GET /api/units` e `GET /api/teams` exigem autenticação, mas a revisão local encontrou ausência de filtro consistente por organização.
- A rota de membros de equipe precisa conferir organização de quem convida e de quem será vinculado, além de impedir troca arbitrária de equipe.
- A rota administrativa de usuário precisa verificar permissão para alterar papel, organização e equipe, bem como validar compatibilidade entre esses campos.
- `canWriteProject` trata `MASTER` como acesso global e usa apenas `Project.organizationId`; não contempla concessão de parceria granular nem auditoria de ações globais.
- Como `PartnerProject` não aponta para o registro `Project` real, não é possível corrigir visibilidade compartilhada com uma simples cláusula de filtro sem primeiro definir e migrar a relação de parceria.

Esses achados tornam a auditoria de autorização mais urgente que o redesenho de dashboards. A correção deve cobrir também rotas por ID, includes relacionais, exportações e uploads; um filtro apenas na tela de listagem não fecha o risco.

## Decisões ainda pendentes de evidência

- Se manter autenticação local JWT ou migrar para provedor gerenciado.
- Se RLS será camada obrigatória ou defesa adicional para Prisma/Next.js.
- Qual provedor atenderá SMS/WhatsApp e e-mail de verificação com custo adequado.
- Política jurídica de retenção e bases aplicáveis a documentos e leads.

