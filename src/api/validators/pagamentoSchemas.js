const { z } = require('zod');

const processarPagamentoSchema = z.object({
  body: z.object({
    pedidoId: z.string().uuid(),
    formaPagamento: z.literal('MOCK'),
    mockDecision: z.enum(['APROVAR', 'REJEITAR']).optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

const consultarPagamentoSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}).optional()
});

module.exports = { processarPagamentoSchema, consultarPagamentoSchema };
