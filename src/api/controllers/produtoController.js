const prisma = require('../../infrastructure/prisma/client');
const AppError = require('../../shared/errors/AppError');

async function criar(req, res) {
  const produto = await prisma.produto.create({ data: req.body });
  return res.status(201).json({ data: produto, message: 'Produto cadastrado com sucesso' });
}

async function listar(req, res) {
  const { page, limit, ativo, nome } = req.query;
  const where = {};
  if (ativo !== undefined) where.ativo = ativo;
  if (nome) where.nome = { contains: nome, mode: 'insensitive' };

  const [data, total] = await Promise.all([
    prisma.produto.findMany({ where, skip: (page - 1) * limit, take: limit }),
    prisma.produto.count({ where })
  ]);
  return res.status(200).json({ data, meta: { page, limit, total } });
}

async function consultar(req, res) {
  const produto = await prisma.produto.findUnique({ where: { id: req.params.id } });
  if (!produto) throw new AppError('Produto não encontrado.', 404, 'PRODUTO_NAO_ENCONTRADO');
  return res.status(200).json({ data: produto });
}

async function atualizar(req, res) {
  const exists = await prisma.produto.findUnique({ where: { id: req.params.id } });
  if (!exists) throw new AppError('Produto não encontrado.', 404, 'PRODUTO_NAO_ENCONTRADO');

  const produto = await prisma.produto.update({ where: { id: req.params.id }, data: req.body });
  return res.status(200).json({ data: produto, message: 'Produto atualizado' });
}

module.exports = { criar, listar, consultar, atualizar };
