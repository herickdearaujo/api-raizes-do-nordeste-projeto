const { z } = require('zod');
const { paginationShape, booleanQuery } = require('./commonSchemas');

const criarPromocaoSchema = z.object({
  body: z.object({
    nome: z.string().min(2),
    tipo: z.enum(['PERCENTUAL', 'VALOR_FIXO', 'COMBO']),
    percentualDesconto: z.number().positive().max(100).optional(),
    valorFixo: z.number().positive().optional(),
    ativa: z.boolean().optional()
  }).superRefine((data, ctx) => {
    if (data.tipo === 'PERCENTUAL' && data.percentualDesconto == null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['percentualDesconto'], message: 'Percentual é obrigatório para promoção percentual.' });
    }
    if (data.tipo === 'VALOR_FIXO' && data.valorFixo == null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['valorFixo'], message: 'Valor fixo é obrigatório para promoção de valor fixo.' });
    }
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

const listarPromocoesSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    ...paginationShape,
    ativa: booleanQuery,
    tipo: z.enum(['PERCENTUAL', 'VALOR_FIXO', 'COMBO']).optional()
  })
});

module.exports = { criarPromocaoSchema, listarPromocoesSchema };
