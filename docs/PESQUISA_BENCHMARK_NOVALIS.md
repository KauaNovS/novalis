# Pesquisa de benchmark do NOVALIS

**Consulta:** 5 de dezembro de 2026. Referências oficiais consultadas; as recomendações abaixo são inferências de produto a partir das funcionalidades descritas pelas próprias plataformas.

## Referências e observações

| Referência | Observação útil | Aplicação possível ao NOVALIS |
|---|---|---|
| HubSpot CRM | Organiza informações em objetos, registros, propriedades e associações entre registros; o modelo ajuda a navegar relações entre pessoas, empresas e negócios. | Modelar organizações, projetos, unidades, usuários e negociações como objetos relacionáveis; manter associação tipada e visível. [Documentação de objetos e associações](https://knowledge.hubspot.com/records/understand-objects) |
| HubSpot Data Model | Oferece visualização do modelo e associações entre tipos de objeto. | Criar documentação navegável do domínio e inspeção administrativa de relações, sem introduzir ferramenta paga no MVP. [Modelo de dados](https://knowledge.hubspot.com/data-management/manage-your-data-model) |
| Sienge Plataforma | Publica acesso a dados por API e documentação de integrações, com recursos liberados para usuários de API. | Tratar integrações imobiliárias como adaptadores com escopos, credenciais segregadas e limites; confirmar disponibilidade e custo direto com fornecedor. [Acesso a dados](https://ajuda.sienge.com.br/support/solutions/articles/153000244087-acesso-ao-banco-de-dados-no-sienge-entenda-as-possibilidades-dispon%C3%ADveis), [configuração de API](https://ajuda.sienge.com.br/support/solutions/articles/153000200928-como-configurar-uma-api-) |
| NestJS Authorization | Documenta autorização baseada em papéis, permissões/claims e policies com decisão por recurso; diferencia não autenticado de não autorizado. | O padrão é transportável para Next.js: centralizar policies/predicados no servidor e testar escopo por registro. Não implica migrar o framework. [Autorização](https://docs.nestjs.com/security/authorization) |
| Vercel | O projeto possui deployments Preview/Production e ambientes/variáveis distintos, inspecionados por integração oficial neste diagnóstico. | Tornar preview por branch o caminho de validação e manter produção associada explicitamente à `main`; conferir banco por ambiente antes da migração.

## Oportunidades para o NOVALIS

- Um grafo de negócio legível: incorporadora/construtora/comercializadora relacionadas ao empreendimento, empreendimento contém torres/unidades e versões de tabela/espelho.
- Proveniência de preço e disponibilidade: documento/importação, data de coleta, revisão, publicação e expiração.
- Busca global com filtros combináveis (tipo, metragem, quartos, vagas, enquadramento, bairro, preço, etapa/status e data de entrega), respeitando parcerias.
- Dashboards por persona que expliquem os números e permitam abrir a lista subjacente.
- Console global com trilha, operações e saúde, separado dos ambientes de negócio.

## Recomendações adotadas para a evolução

1. Não copiar tela de CRM genérico: priorizar catálogo/unidades e relações imobiliárias verificáveis.
2. Basear relações empresariais em associações tipadas, suportando múltiplas incorporadoras e construtoras por empreendimento.
3. Manter permissões por ação e escopo; perfil visual não concede acesso.
4. Separar catálogo compartilhável de CRM e dados pessoais.
5. Validar integração externa em homologação e estimar custo/limites antes de escolher fornecedor.

## Limites desta pesquisa

Esta é uma primeira rodada de benchmark documental, não teste prático de contas concorrentes nem pesquisa com usuários. Preços/licenciamento, cobertura das APIs e políticas de fornecedores mudam; precisam ser confirmados no momento de contratar. Não foram adicionadas dependências externas ao produto nesta etapa.

