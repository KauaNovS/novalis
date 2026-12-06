# Identidade do banco Production

**Data:** atualizado em 06/12/2026. **Resultado:** NÃO COMPROVADO para a conexão efetiva do runtime.

Vercel project novalis (prj_Nw2I5Wc8u5UVPBrihqESpIEZtFuV). Deployment Production READY na main, SHA b86380a762d8e5eeffd8d97b5ca8cbd40309a2cd, criado em 29/08/2026.

DATABASE_URL é manual, Secret/Sensitive, Production-only. A API retornou decrypted=false; não obtivemos nem expusemos o hostname.

Vercel store `store_B8cdSmeeM2BrqaFa` confirma que a integração Neon associada ao projeto NOVALIS aponta ao recurso `neon-blue-kite`, Project ID `bitter-cake-78773510`, para Preview e Production. O Owner informou ter confirmado diretamente no Neon a branch `main` (`br-nameless-base-aw803asj`) e o endpoint `ep-ancient-math-awdxrgpn.c-12.us-east-1.aws.neon.tech` (pooled ou direto conforme variável). Isso identifica o recurso integrado, mas não o `DATABASE_URL` manual de Production.

O projeto antigo `novalis`, Project ID `fragrant-morning-31155214`, branch `production` (`br-nameless-star-ay0847bb`), consta em relatório anterior como arquivado.

O cadastro manual `DATABASE_URL` tem precedência sobre `NOVALIS_DATABASE_URL` no código Production consultado. Como o valor manual é secreto e não foi correlacionado, não é possível afirmar que Production use o recurso integrado.

**Para fechar:** correlacionar localmente o hostname da variável manual Production com Project ID e Branch ID, sem revelar URL/credenciais; confirmar o branch do deployment Preview e runtime do backend. Nenhuma consulta SQL, alteração de infraestrutura ou deploy ocorreu.

