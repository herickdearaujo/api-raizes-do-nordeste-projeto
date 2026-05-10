const swaggerJsdoc = require('swagger-jsdoc');

const errorResponses = {
  400: { description: 'Requisição inválida', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
  401: { description: 'Não autenticado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
  403: { description: 'Sem permissão', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
  404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
  409: { description: 'Conflito ou regra de negócio violada', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
  422: { description: 'Erro de validação', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
};

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Raízes do Nordeste API',
      version: '1.1.0',
      description: 'API Back-End para pedidos multicanal, estoque por unidade, pagamento mock, fidelidade, promoções e auditoria.'
    },
    servers: [{ url: 'http://localhost:3000/api/v1' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
      },
      parameters: {
        Page: { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
        Limit: { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 } },
        Id: { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'VALIDATION_ERROR' },
            message: { type: 'string', example: 'Dados inválidos.' },
            details: { type: 'array', items: { type: 'object' } },
            timestamp: { type: 'string', format: 'date-time' },
            path: { type: 'string', example: '/api/v1/pedidos' },
            requestId: { type: 'string', nullable: true }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'senha'],
          properties: { email: { type: 'string', example: 'cliente@exemplo.com' }, senha: { type: 'string', example: 'Senha@123' } }
        },
        LoginResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'object',
              properties: {
                accessToken: { type: 'string' },
                user: { type: 'object', properties: { id: { type: 'string' }, nome: { type: 'string' }, email: { type: 'string' }, role: { type: 'string' } } }
              }
            },
            message: { type: 'string' }
          }
        },
        CriarUsuarioRequest: {
          type: 'object',
          required: ['nome', 'email', 'senha'],
          properties: {
            nome: { type: 'string', example: 'Maria Cliente' },
            email: { type: 'string', example: 'maria@exemplo.com' },
            senha: { type: 'string', example: 'Senha@123' },
            consentimentoLGPD: { type: 'boolean', example: true }
          }
        },
        CriarColaboradorRequest: {
          type: 'object',
          required: ['nome', 'email', 'senha', 'role'],
          properties: {
            nome: { type: 'string', example: 'Atendente Loja' },
            email: { type: 'string', example: 'atendente2@exemplo.com' },
            senha: { type: 'string', example: 'Senha@123' },
            role: { type: 'string', enum: ['CLIENTE', 'ATENDENTE', 'COZINHA', 'GERENTE', 'ADMIN'], example: 'ATENDENTE' }
          }
        },
        CriarPedidoRequest: {
          type: 'object',
          required: ['canalPedido', 'clienteId', 'unidadeId', 'itens', 'formaPagamento'],
          properties: {
            canalPedido: { type: 'string', enum: ['APP', 'TOTEM', 'BALCAO', 'PICKUP', 'WEB'], example: 'TOTEM' },
            clienteId: { type: 'string', format: 'uuid' },
            unidadeId: { type: 'string', format: 'uuid' },
            itens: {
              type: 'array',
              minItems: 1,
              items: {
                type: 'object',
                required: ['produtoId', 'quantidade'],
                properties: { produtoId: { type: 'string', format: 'uuid' }, quantidade: { type: 'integer', minimum: 1, example: 2 } }
              }
            },
            formaPagamento: { type: 'string', enum: ['MOCK'], example: 'MOCK' }
          }
        },
        AtualizarStatusPedidoRequest: {
          type: 'object',
          required: ['status'],
          properties: { status: { type: 'string', enum: ['PREPARANDO', 'PRONTO', 'ENTREGUE', 'CANCELADO'], example: 'PREPARANDO' } }
        },
        ProcessarPagamentoRequest: {
          type: 'object',
          required: ['pedidoId', 'formaPagamento'],
          properties: {
            pedidoId: { type: 'string', format: 'uuid' },
            formaPagamento: { type: 'string', enum: ['MOCK'], example: 'MOCK' },
            mockDecision: { type: 'string', enum: ['APROVAR', 'REJEITAR'], example: 'APROVAR' }
          }
        },
        MovimentarEstoqueRequest: {
          type: 'object',
          required: ['unidadeId', 'produtoId', 'quantidade'],
          properties: {
            unidadeId: { type: 'string', format: 'uuid' },
            produtoId: { type: 'string', format: 'uuid' },
            quantidade: { type: 'integer', minimum: 1, example: 5 },
            observacao: { type: 'string', example: 'Reposição semanal' },
            motivo: { type: 'string', example: 'Perda operacional' }
          }
        },
        CriarPromocaoRequest: {
          type: 'object',
          required: ['nome', 'tipo'],
          properties: {
            nome: { type: 'string', example: 'Campanha Junina' },
            tipo: { type: 'string', enum: ['PERCENTUAL', 'VALOR_FIXO', 'COMBO'], example: 'PERCENTUAL' },
            percentualDesconto: { type: 'number', example: 10 },
            valorFixo: { type: 'number', example: 5 },
            ativa: { type: 'boolean', example: true }
          }
        }
      }
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/auth/login': {
        post: {
          tags: ['Auth'], summary: 'Autentica usuário e retorna token JWT.', security: [],
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } } },
          responses: { 200: { description: 'Login válido', content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } } }, ...errorResponses }
        }
      },
      '/usuarios': {
        post: {
          tags: ['Usuarios'], summary: 'Cadastra cliente público.', security: [],
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CriarUsuarioRequest' } } } },
          responses: { 201: { description: 'Criado' }, ...errorResponses }
        },
        get: { tags: ['Usuarios'], summary: 'Lista usuários. Perfis: GERENTE/ADMIN.', parameters: [{ $ref: '#/components/parameters/Page' }, { $ref: '#/components/parameters/Limit' }, { name: 'role', in: 'query', schema: { type: 'string' } }], responses: { 200: { description: 'OK' }, ...errorResponses } }
      },
      '/usuarios/colaboradores': {
        post: { tags: ['Usuarios'], summary: 'Cadastra usuário operacional. Perfis: GERENTE/ADMIN.', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CriarColaboradorRequest' } } } }, responses: { 201: { description: 'Criado' }, ...errorResponses } }
      },
      '/usuarios/me': { get: { tags: ['Usuarios'], summary: 'Consulta usuário autenticado.', responses: { 200: { description: 'OK' }, ...errorResponses } } },
      '/unidades': {
        get: { tags: ['Unidades'], summary: 'Lista unidades.', security: [], parameters: [{ $ref: '#/components/parameters/Page' }, { $ref: '#/components/parameters/Limit' }, { name: 'ativa', in: 'query', schema: { type: 'boolean' } }], responses: { 200: { description: 'OK' }, ...errorResponses } },
        post: { tags: ['Unidades'], summary: 'Cadastra unidade. Perfis: GERENTE/ADMIN.', requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['nome', 'endereco'], properties: { nome: { type: 'string' }, endereco: { type: 'string' }, ativa: { type: 'boolean' } } } } } }, responses: { 201: { description: 'Criado' }, ...errorResponses } }
      },
      '/unidades/{id}': {
        get: { tags: ['Unidades'], summary: 'Consulta unidade.', security: [], parameters: [{ $ref: '#/components/parameters/Id' }], responses: { 200: { description: 'OK' }, ...errorResponses } },
        patch: { tags: ['Unidades'], summary: 'Atualiza unidade. Perfis: GERENTE/ADMIN.', parameters: [{ $ref: '#/components/parameters/Id' }], responses: { 200: { description: 'Atualizado' }, ...errorResponses } }
      },
      '/unidades/{id}/cardapio': { get: { tags: ['Cardapio'], summary: 'Consulta cardápio por unidade com disponibilidade de estoque.', security: [], parameters: [{ $ref: '#/components/parameters/Id' }], responses: { 200: { description: 'OK' }, ...errorResponses } } },
      '/produtos': {
        get: { tags: ['Produtos'], summary: 'Lista produtos.', security: [], parameters: [{ $ref: '#/components/parameters/Page' }, { $ref: '#/components/parameters/Limit' }, { name: 'ativo', in: 'query', schema: { type: 'boolean' } }, { name: 'nome', in: 'query', schema: { type: 'string' } }], responses: { 200: { description: 'OK' }, ...errorResponses } },
        post: { tags: ['Produtos'], summary: 'Cadastra produto. Perfis: GERENTE/ADMIN.', responses: { 201: { description: 'Criado' }, ...errorResponses } }
      },
      '/produtos/{id}': {
        get: { tags: ['Produtos'], summary: 'Consulta produto.', security: [], parameters: [{ $ref: '#/components/parameters/Id' }], responses: { 200: { description: 'OK' }, ...errorResponses } },
        patch: { tags: ['Produtos'], summary: 'Atualiza produto. Perfis: GERENTE/ADMIN.', parameters: [{ $ref: '#/components/parameters/Id' }], responses: { 200: { description: 'Atualizado' }, ...errorResponses } }
      },
      '/estoque': { get: { tags: ['Estoque'], summary: 'Lista estoque por unidade/produto. Perfis: ATENDENTE/COZINHA/GERENTE/ADMIN.', parameters: [{ $ref: '#/components/parameters/Page' }, { $ref: '#/components/parameters/Limit' }, { name: 'unidadeId', in: 'query', schema: { type: 'string', format: 'uuid' } }, { name: 'produtoId', in: 'query', schema: { type: 'string', format: 'uuid' } }], responses: { 200: { description: 'OK' }, ...errorResponses } } },
      '/estoque/entradas': { post: { tags: ['Estoque'], summary: 'Registra entrada de estoque. Perfis: GERENTE/ADMIN.', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/MovimentarEstoqueRequest' } } } }, responses: { 201: { description: 'Entrada registrada' }, ...errorResponses } } },
      '/estoque/saidas': { post: { tags: ['Estoque'], summary: 'Registra saída manual de estoque. Perfis: GERENTE/ADMIN.', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/MovimentarEstoqueRequest' } } } }, responses: { 201: { description: 'Saída registrada' }, ...errorResponses } } },
      '/pedidos': {
        post: { tags: ['Pedidos'], summary: 'Cria pedido com canalPedido obrigatório e reserva estoque.', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CriarPedidoRequest' } } } }, responses: { 201: { description: 'Pedido criado' }, ...errorResponses } },
        get: { tags: ['Pedidos'], summary: 'Lista pedidos com filtros por canalPedido/status/unidade/cliente.', parameters: [{ $ref: '#/components/parameters/Page' }, { $ref: '#/components/parameters/Limit' }, { name: 'canalPedido', in: 'query', schema: { type: 'string', enum: ['APP', 'TOTEM', 'BALCAO', 'PICKUP', 'WEB'] } }, { name: 'status', in: 'query', schema: { type: 'string' } }], responses: { 200: { description: 'OK' }, ...errorResponses } }
      },
      '/pedidos/{id}': { get: { tags: ['Pedidos'], summary: 'Consulta pedido por ID.', parameters: [{ $ref: '#/components/parameters/Id' }], responses: { 200: { description: 'OK' }, ...errorResponses } } },
      '/pedidos/{id}/status': { patch: { tags: ['Pedidos'], summary: 'Atualiza status operacional do pedido.', parameters: [{ $ref: '#/components/parameters/Id' }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AtualizarStatusPedidoRequest' } } } }, responses: { 200: { description: 'Atualizado' }, ...errorResponses } } },
      '/pedidos/{id}/cancelar': { patch: { tags: ['Pedidos'], summary: 'Cancela pedido e devolve estoque quando aplicável.', parameters: [{ $ref: '#/components/parameters/Id' }], responses: { 200: { description: 'Cancelado' }, ...errorResponses } } },
      '/pagamentos': { post: { tags: ['Pagamentos'], summary: 'Processa pagamento mock aprovado ou recusado.', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ProcessarPagamentoRequest' } } } }, responses: { 200: { description: 'Processado' }, ...errorResponses } } },
      '/pagamentos/{id}': { get: { tags: ['Pagamentos'], summary: 'Consulta pagamento.', parameters: [{ $ref: '#/components/parameters/Id' }], responses: { 200: { description: 'OK' }, ...errorResponses } } },
      '/fidelidade/saldo': { get: { tags: ['Fidelidade'], summary: 'Consulta saldo de pontos do cliente autenticado.', responses: { 200: { description: 'OK' }, ...errorResponses } } },
      '/fidelidade/resgatar': { post: { tags: ['Fidelidade'], summary: 'Resgata pontos do cliente autenticado.', requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['pontos'], properties: { pontos: { type: 'integer', minimum: 1, example: 10 } } } } } }, responses: { 200: { description: 'Resgatado' }, ...errorResponses } } },
      '/promocoes': {
        get: { tags: ['Promocoes'], summary: 'Lista promoções/campanhas.', security: [], parameters: [{ $ref: '#/components/parameters/Page' }, { $ref: '#/components/parameters/Limit' }, { name: 'ativa', in: 'query', schema: { type: 'boolean' } }, { name: 'tipo', in: 'query', schema: { type: 'string' } }], responses: { 200: { description: 'OK' }, ...errorResponses } },
        post: { tags: ['Promocoes'], summary: 'Cadastra promoção/campanha. Perfis: GERENTE/ADMIN.', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CriarPromocaoRequest' } } } }, responses: { 201: { description: 'Criado' }, ...errorResponses } }
      },
      '/auditoria': { get: { tags: ['Auditoria'], summary: 'Lista logs. Perfis: GERENTE/ADMIN.', parameters: [{ $ref: '#/components/parameters/Page' }, { $ref: '#/components/parameters/Limit' }], responses: { 200: { description: 'OK' }, ...errorResponses } } }
    }
  },
  apis: []
};

module.exports = swaggerJsdoc(options);
