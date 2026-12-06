# Plano de isolamento de ambientes

**Proposta condicionada ao Gate 0. Nenhuma configuração alterada.**

| Ambiente | Evidência atual | Pendência |
|---|---|---|
| Development | Compose define Postgres local | Conexão efetivamente usada por cada processo |
| Preview | Código usa fallback NOVALIS_DATABASE_URL | Host e branch |
| Production | DATABASE_URL manual e secreta | Host/projeto/branch |
| Backend | Cliente Prisma separado | Hosting, escopo e banco |

Sequência segura:
1. Confirmar host/Project ID/Branch ID de cada processo e ambiente.
2. Definir Production imutável e Development/Preview isolados; avaliar custo antes de criar recursos.
3. Preparar envs canônicas separadas para web e backend; retirar fallback silencioso só após config e rollback.
4. Validar ambiente/host antes da criação de cada PrismaClient, sem logs de URL/credenciais.
5. Separar migration/seed do build geral.
6. Executar testes sintéticos e integrados em banco não produtivo identificado.
7. Fazer deploy Preview e revisão antes de pedir autorização específica para Production.

Não restaurar branch arquivada, migrar dados, alterar envs ou publicar até completar identidade e obter autorização específica para a ação externa.

