const { z } = require('zod');

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    senha: z.string().min(6)
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

module.exports = { loginSchema };
