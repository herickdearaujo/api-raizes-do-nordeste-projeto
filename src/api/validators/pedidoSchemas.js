const { z } = require('zod');
const { CANAIS_PEDIDO } = require('../../domain/enums/canalPedido');
const { paginationShape } = require('./commonSchemas');

const itemPedidoSchema = z.object({
  produtoId: z.string().uuid(),
  quantidade: z.number().int().positive()
});

const criarPedidoSchema = z.object({
  body: z.object({
    canalPedido: z.enum(CANAIS_PEDIDO),
    clienteId: z.string().uuid(),
    unidadeId: z.string().uuid(),
    itens: z.array(itemPedidoSchema).min(1),
    formaPagamento: z.literal('MOCK')
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

const listarPedidosSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    ...paginationShape,
    canalPedido: z.enum(CANAIS_PEDIDO).optional(),
    status: z.enum(['AGUARDANDO_PAGAMENTO', 'PAGO', 'REJEITADO', 'PREPARANDO', 'PRONTO', 'ENTREGUE', 'CANCELADO']).optional(),
    unidadeId: z.string().uuid().optional(),
    clienteId: z.string().uuid().optional()
  })
});

const pedidoIdSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}).optional()
});

const atualizarStatusSchema = z.object({
  body: z.object({
    status: z.enum(['PREPARANDO', 'PRONTO', 'ENTREGUE', 'CANCELADO'])
  }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}).optional()
});

module.exports = { criarPedidoSchema, listarPedidosSchema, pedidoIdSchema, atualizarStatusSchema };
