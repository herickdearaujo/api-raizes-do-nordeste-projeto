const { z } = require('zod');
const { paginationShape, booleanQuery } = require('./commonSchemas');

const criarUnidadeSchema = z.object({
  body: z.object({ nome: z.string().min(2), endereco: z.string().min(2), ativa: z.boolean().optional() }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

const atualizarUnidadeSchema = z.object({
  body: z.object({ nome: z.string().min(2).optional(), endereco: z.string().min(2).optional(), ativa: z.boolean().optional() })
    .refine((data) => Object.keys(data).length > 0, { message: 'Informe ao menos um campo para atualização.' }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}).optional()
});

const listarUnidadesSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    ...paginationShape,
    ativa: booleanQuery
  })
});

const criarProdutoSchema = z.object({
  body: z.object({
    nome: z.string().min(2),
    descricao: z.string().optional(),
    preco: z.number().positive(),
    ativo: z.boolean().optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

const atualizarProdutoSchema = z.object({
  body: z.object({
    nome: z.string().min(2).optional(),
    descricao: z.string().optional(),
    preco: z.number().positive().optional(),
    ativo: z.boolean().optional()
  }).refine((data) => Object.keys(data).length > 0, { message: 'Informe ao menos um campo para atualização.' }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}).optional()
});

const listarProdutosSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    ...paginationShape,
    ativo: booleanQuery,
    nome: z.string().min(1).optional()
  })
});

const movimentarEstoqueSchema = z.object({
  body: z.object({
    unidadeId: z.string().uuid(),
    produtoId: z.string().uuid(),
    quantidade: z.number().int().positive(),
    observacao: z.string().optional(),
    motivo: z.string().optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

const listarEstoqueSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    ...paginationShape,
    unidadeId: z.string().uuid().optional(),
    produtoId: z.string().uuid().optional()
  })
});

module.exports = {
  criarUnidadeSchema,
  atualizarUnidadeSchema,
  listarUnidadesSchema,
  criarProdutoSchema,
  atualizarProdutoSchema,
  listarProdutosSchema,
  movimentarEstoqueSchema,
  listarEstoqueSchema
};
