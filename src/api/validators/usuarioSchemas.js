const { z } = require('zod');
const { paginationShape } = require('./commonSchemas');

const criarUsuarioSchema = z.object({
  body: z.object({
    nome: z.string().min(2),
    email: z.string().email(),
    senha: z.string().min(6),
    consentimentoLGPD: z.boolean().optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

const criarColaboradorSchema = z.object({
  body: z.object({
    nome: z.string().min(2),
    email: z.string().email(),
    senha: z.string().min(6),
    role: z.enum(['CLIENTE', 'ATENDENTE', 'COZINHA', 'GERENTE', 'ADMIN']),
    consentimentoLGPD: z.boolean().optional()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

const listarUsuariosSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    ...paginationShape,
    role: z.enum(['CLIENTE', 'ATENDENTE', 'COZINHA', 'GERENTE', 'ADMIN']).optional()
  })
});

module.exports = { criarUsuarioSchema, criarColaboradorSchema, listarUsuariosSchema };
