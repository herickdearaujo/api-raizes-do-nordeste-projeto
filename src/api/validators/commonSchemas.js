const { z } = require('zod');

const uuidParamSchema = (paramName = 'id') => z.object({
  body: z.object({}).optional(),
  params: z.object({ [paramName]: z.string().uuid() }),
  query: z.object({}).optional()
});

const paginationShape = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
};

const booleanQuery = z.enum(['true', 'false']).transform((value) => value === 'true').optional();

module.exports = { uuidParamSchema, paginationShape, booleanQuery };
