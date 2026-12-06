# Execução da remediação Core

## Corrigido

- Sessões de usuário e empresa parceira usam cookies `HttpOnly`; os tokens não são mais persistidos em `localStorage`.
- Rotas privadas exigem sessão ativa. Rotas administrativas e a listagem de parceiros exigem papel `MASTER`.
- Consultas de clientes, negócios, interações, atividades e exportações CRM são limitadas ao corretor responsável.
- O endpoint de diagnóstico do ambiente retorna 404.
- Alterações de catálogo verificam o vínculo organizacional do empreendimento. Exclusões de empreendimentos/unidades agora arquivam o registro para preservar histórico.
- O backend de importação/OCR exige usuário ativo `MASTER` e limita uploads a 25 MB.
- O Multer vulnerável da linha 1.x foi atualizado para 2.5.0, com base nos avisos e correções publicados pelo [repositório oficial](https://github.com/expressjs/multer/releases).
- A unidade TAG do 2º pavimento, final 08 (38,26 m²), foi corrigida de NR Garden para HIS-2 após conferência na tabela oficial de novembro de 2026. O total é 128 HIS-2, 24 R2V em permuta e 17 NR, em 169 unidades.
- Recuperação de senha usa token aleatório armazenado somente como hash, validade de 30 minutos, consumo único e resposta que não revela se o e-mail existe.

## Preparação e validações

- Migração aditiva `20261205_password_reset_tokens` criada, mas não aplicada.
- Nenhum seed, `db push`, migração ou alteração em banco conectado foi executado.
- A disponibilidade atual não foi inferida do tabelão de preços; depende de espelho oficial com data de referência.
- `npm run test:unit`: aprovado (3 testes).
- `npm run typecheck`: aprovado.
- `npx prisma validate`: aprovado com `DATABASE_URL` fictício.
- Build não executado: o avaliador automático bloqueou a chamada por identificar risco de execução de `db push --accept-data-loss`/seed no script de build. Não foi tentado contornar esse bloqueio.
- `npm audit` não obteve resposta do registry por falha de DNS; `npm install` informou 6 vulnerabilidades (1 moderada, 4 altas, 1 crítica), que não foram corrigidas automaticamente.
- O backend também sinalizou 25 vulnerabilidades (11 moderadas, 10 altas e 4 críticas). A consulta de advisories não foi concluída; não apliquei correções automáticas de dependências.
- Backend: `npm run build`, `npm run type-check`, `npm test` e `npm run lint` aprovados.

## Pendências para habilitação/produção

1. Configurar `RESEND_API_KEY`, `EMAIL_FROM` e `NEXT_PUBLIC_APP_URL` na Vercel para recuperação por e-mail.
2. Configurar `JWT_SECRET` aleatório com pelo menos 32 caracteres; não reutilizar texto de exemplo.
3. Aplicar a migração aditiva em homologação, validar login e recuperação e só então planejar produção.
4. Trocar o limitador em memória por armazenamento compartilhado antes de escalar em múltiplas instâncias.
5. Revisar vulnerabilidades restantes quando o registry estiver acessível.
6. Confirmar regra de compartilhamento de clientes entre equipes e adequar o escopo se a política do CRM permitir acesso por equipe.
7. Definir e implementar fluxos separados de confirmação de e-mail, telefone e documentos para cada perfil; esses fluxos ainda não estão prontos e não devem ser apresentados como verificados.
