# Console Administrativo Global

## Objetivo

Operar a plataforma como serviço: organizações, usuários, aprovações, saúde, planos e suporte. É uma experiência separada dos painéis de incorporadora, construtora e imobiliária.

## Áreas

1. **Visão global:** organizações ativas, novos cadastros, pendências, erros operacionais e tendências, com período e filtros.
2. **Organizações:** pesquisa, perfil, tipo, responsáveis, estado, plano, vínculos, projetos e histórico.
3. **Usuários e vínculos:** identidade, verificações, memberships, convites, equipe, bloqueio e sessões.
4. **Aprovações:** cadastros e parcerias em fila, evidências, decisão, responsável e prazo.
5. **Catálogo e qualidade:** projetos, duplicidades, evidência/fonte, atualização de preço e estoque, material publicado.
6. **Auditoria e suporte:** eventos pesquisáveis, correlação, exportação restrita e sessões assistidas temporárias.
7. **Planos e configuração:** limites, flags e parâmetros; alterações com revisão/registro.
8. **Saúde:** disponibilidade de integrações, filas, erros e latência sem expor segredos.

## Proteções obrigatórias

- Acesso global separado por permissão, com MFA.
- Ações irreversíveis ou de alto impacto pedem justificativa e confirmação contextual.
- Registro de antes/depois com dados sensíveis redigidos.
- Separação entre quem pede e quem aprova para mudanças críticas, quando viável.
- Nenhum segredo exibido no console; mostrar nome, ambiente e estado da variável.
- Impersonação claramente identificada, consentida quando cabível, com motivo e expiração curta.
- Métricas agregadas por padrão; acesso a dados pessoais apenas quando necessário ao suporte.

