const prisma = require('../../infrastructure/prisma/client');

async function listar(req, res) {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);

  const [data, total] = await Promise.all([
    prisma.logAuditoria.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.logAuditoria.count()
  ]);

  return res.status(200).json({ data, meta: { page, limit, total } });
}

module.exports = { listar };
