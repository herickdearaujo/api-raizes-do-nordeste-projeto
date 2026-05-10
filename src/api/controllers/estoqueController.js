const prisma = require('../../infrastructure/prisma/client');
const AppError = require('../../shared/errors/AppError');
const { logAction } = require('../../infrastructure/services/auditService');

async function listar(req, res) {
  const { page, limit, unidadeId, produtoId } = req.query;
  const where = {};
  if (unidadeId) where.unidadeId = unidadeId;
  if (produtoId) where.produtoId = produtoId;

  const [data, total] = await Promise.all([
    prisma.estoque.findMany({ where, include: { produto: true, unidade: true }, skip: (page - 1) * limit, take: limit }),
    prisma.estoque.count({ where })
  ]);
  return res.status(200).json({ data, meta: { page, limit, total } });
}

async function validarUnidadeProduto(unidadeId, produtoId) {
  const [unidade, produto] = await Promise.all([
    prisma.unidade.findUnique({ where: { id: unidadeId } }),
    prisma.produto.findUnique({ where: { id: produtoId } })
  ]);

  if (!unidade || !unidade.ativa) throw new AppError('Unidade não encontrada ou inativa.', 404, 'UNIDADE_NAO_ENCONTRADA');
  if (!produto || !produto.ativo) throw new AppError('Produto não encontrado ou inativo.', 404, 'PRODUTO_NAO_ENCONTRADO');
}

async function entrada(req, res) {
  const { unidadeId, produtoId, quantidade, observacao } = req.body;
  await validarUnidadeProduto(unidadeId, produtoId);

  const estoque = await prisma.estoque.upsert({
    where: { unidadeId_produtoId: { unidadeId, produtoId } },
    update: { quantidade: { increment: quantidade } },
    create: { unidadeId, produtoId, quantidade }
  });

  await logAction({ usuarioId: req.user.sub, acao: 'ENTRADA_ESTOQUE', entidade: 'Estoque', entidadeId: estoque.id, payload: { quantidade, observacao } });
  return res.status(201).json({ data: { estoqueId: estoque.id, quantidadeAtual: estoque.quantidade }, message: 'Entrada registrada' });
}

async function saida(req, res) {
  const { unidadeId, produtoId, quantidade, motivo } = req.body;
  await validarUnidadeProduto(unidadeId, produtoId);

  const estoque = await prisma.estoque.findUnique({ where: { unidadeId_produtoId: { unidadeId, produtoId } } });
  if (!estoque) throw new AppError('Estoque não encontrado.', 404, 'ESTOQUE_NAO_ENCONTRADO');

  const atualizado = await prisma.$transaction(async (tx) => {
    const result = await tx.estoque.updateMany({
      where: { id: estoque.id, quantidade: { gte: quantidade } },
      data: { quantidade: { decrement: quantidade } }
    });

    if (result.count !== 1) throw new AppError('Estoque insuficiente.', 409, 'ESTOQUE_INSUFICIENTE');

    return tx.estoque.findUnique({ where: { id: estoque.id } });
  });

  await logAction({ usuarioId: req.user.sub, acao: 'SAIDA_ESTOQUE', entidade: 'Estoque', entidadeId: estoque.id, payload: { quantidade, motivo } });
  return res.status(201).json({ data: { estoqueId: atualizado.id, quantidadeAtual: atualizado.quantidade }, message: 'Saída registrada' });
}

module.exports = { listar, entrada, saida };
