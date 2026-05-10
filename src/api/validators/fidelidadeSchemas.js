const { z } = require('zod');

const resgatarPontosSchema = z.object({
  body: z.object({
    pontos: z.number().int().positive()
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

module.exports = { resgatarPontosSchema };
