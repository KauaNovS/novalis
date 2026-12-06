# Plano de remediação de infraestrutura

**Plano; não implementado nesta etapa.**

| Fase | Trabalho | Aceite | Reversão |
|---|---|---|---|
| 1 | Confirmar web Production/Preview e backend com host e IDs Neon | Gate 0 | Nenhuma mudança |
| 2 | Desenhar bancos/branches isolados e checar custo/estado | Architecture aprovada | Manter config atual sem escrita |
| 3 | Configurar envs explícitas e remover fallback | Diff e variáveis conferidas por Owner | Reverter commit/config aprovada |
| 4 | Guardas de host/ambiente nos dois clientes Prisma | Testes e revisão | Reverter código |
| 5 | Separar migrations/seeds do build | Ensaio em branch não-prod | Não executar/reverter branch de teste |
| 6 | Validar Preview | Host/branch provados, testes aprovados | Reverter deployment Preview |
| 7 | Publicar Production | Gates 0–2, janela e autorização própria | Rollback para deployment conhecido |

Não migrar dados, apontar URL por suposição, restaurar branch arquivada ou usar Production como teste.

