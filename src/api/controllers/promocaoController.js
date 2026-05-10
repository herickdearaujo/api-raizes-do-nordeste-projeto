const prisma = require('../../infrastructure/prisma/client');

async function criar(req, res) {
  const promocao = await prisma.promocao.create({ data: req.body });
  return res.status(201).json({ data: promocao, message: 'Promoção cadastrada com sucesso' });
}

async function listar(req, res) {
  const { page, limit, ativa, tipo } = req.query;
  const where = {};
  if (ativa !== undefined) where.ativa = ativa;
  if (tipo) where.tipo = tipo;

  const [data, total] = await Promise.all([
    prisma.promocao.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.promocao.count({ where })
  ]);

  return res.status(200).json({ data, meta: { page, limit, total } });
}

module.exports = { criar, listar };
