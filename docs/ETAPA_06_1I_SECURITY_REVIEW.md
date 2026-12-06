# Revisão de segurança — Etapa 06.1-I

**Somente leitura; não é teste de invasão. Nenhum segredo revelado.**

1. **Production sem identidade inequívoca.** neon-blue-kite/main é candidato provável pelo marcador “vercel production branch”, mas DATABASE_URL manual permanece oculta e sem vínculo comprovado.
2. **Preview sem isolamento confirmado.** Código usa fallback integrado; endpoint/branch desconhecidos. Não é evidência de incidente ou acesso cruzado.
3. **Backend sem proveniência do runtime.** GHCR publishing não prova hospedagem, imagem ativa ou env vars; Prisma backend é independente.
4. **CI do Preview falhou antes da imagem Docker.** Deploy READY do frontend não indica backend atualizado.
5. **Guardas locais podem impedir startup se publicadas sem config.** Marcadores não aparecem em lista project-scoped; shared vars não enumeráveis com ferramenta disponível.
6. **Branch Neon novalis/production está archived.** Não a restaurar ou presumir como alvo.
7. **/health não atesta banco; autenticação MASTER consultada usa Prisma**, portanto uma instrumentação runtime precisaria de revisão própria.
8. Não foi executado SQL, seed, migration, teste ou deploy.

Controles: obter IDs não secretos pelo Owner; não compartilhar URL/credenciais; sem escrita em Preview/Production; revisar diff e rollback antes de qualquer mudança. Gate 0 e 1 bloqueados.

