const prisma = require('../../infrastructure/prisma/client');
const AppError = require('../../shared/errors/AppError');

async function criar(req, res) {
  const unidade = await prisma.unidade.create({ data: req.body });
  return res.status(201).json({ data: unidade, message: 'Unidade cadastrada com sucesso' });
}

async function listar(req, res) {
  const { page, limit, ativa } = req.query;
  const where = ativa !== undefined ? { ativa } : {};
  const [data, total] = await Promise.all([
    prisma.unidade.findMany({ where, skip: (page - 1) * limit, take: limit }),
    prisma.unidade.count({ where })
  ]);
  return res.status(200).json({ data, meta: { page, limit, total } });
}

async function consultar(req, res) {
  const unidade = await prisma.unidade.findUnique({ where: { id: req.params.id } });
  if (!unidade) throw new AppError('Unidade não encontrada.', 404, 'UNIDADE_NAO_ENCONTRADA');
  return res.status(200).json({ data: unidade });
}

async function atualizar(req, res) {
  const exists = await prisma.unidade.findUnique({ where: { id: req.params.id } });
  if (!exists) throw new AppError('Unidade não encontrada.', 404, 'UNIDADE_NAO_ENCONTRADA');

  const unidade = await prisma.unidade.update({ where: { id: req.params.id }, data: req.body });
  return res.status(200).json({ data: unidade, message: 'Unidade atualizada' });
}

async function cardapio(req, res) {
  const unidade = await prisma.unidade.findUnique({ where: { id: req.params.id } });
  if (!unidade || !unidade.ativa) throw new AppError('Unidade não encontrada ou inativa.', 404, 'UNIDADE_NAO_ENCONTRADA');

  const itens = await prisma.estoque.findMany({
    where: { unidadeId: req.params.id, produto: { ativo: true } },
    include: { produto: true },
    orderBy: { produto: { nome: 'asc' } }
  });

  const data = itens.map((item) => ({
    produtoId: item.produtoId,
    nome: item.produto.nome,
    descricao: item.produto.descricao,
    preco: Number(item.produto.preco),
    disponivel: item.quantidade > 0,
    estoqueDisponivel: item.quantidade
  }));

  return res.status(200).json({ data });
}

module.exports = { criar, listar, consultar, atualizar, cardapio };
