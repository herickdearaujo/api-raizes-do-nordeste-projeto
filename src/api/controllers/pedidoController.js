const prisma = require('../../infrastructure/prisma/client');
const AppError = require('../../shared/errors/AppError');
const { criarPedidoUseCase } = require('../../application/useCases/pedidos/criarPedidoUseCase');
const { atualizarStatusPedidoUseCase } = require('../../application/useCases/pedidos/atualizarStatusPedidoUseCase');
const { cancelarPedidoUseCase } = require('../../application/useCases/pedidos/cancelarPedidoUseCase');

async function criar(req, res) {
  const result = await criarPedidoUseCase({
    ...req.body,
    usuarioId: req.user.sub,
    usuarioRole: req.user.role
  });
  return res.status(201).json({ data: result, message: 'Pedido criado com sucesso' });
}

async function listar(req, res) {
  const { page, limit, canalPedido, status, unidadeId, clienteId } = req.query;
  const where = {};

  if (canalPedido) where.canalPedido = canalPedido;
  if (status) where.status = status;
  if (unidadeId) where.unidadeId = unidadeId;
  if (clienteId) where.clienteId = clienteId;

  // Cliente comum visualiza apenas seus próprios pedidos, mesmo se tentar passar outro clienteId.
  if (req.user.role === 'CLIENTE') where.clienteId = req.user.sub;

  const [data, total] = await Promise.all([
    prisma.pedido.findMany({
      where,
      include: { itens: true, pagamento: true },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.pedido.count({ where })
  ]);

  return res.status(200).json({ data, meta: { page, limit, total } });
}

async function consultar(req, res) {
  const pedido = await prisma.pedido.findUnique({
    where: { id: req.params.id },
    include: { itens: true, pagamento: true }
  });
  if (!pedido) throw new AppError('Pedido não encontrado.', 404, 'PEDIDO_NAO_ENCONTRADO');

  if (req.user.role === 'CLIENTE' && pedido.clienteId !== req.user.sub) {
    throw new AppError('Sem permissão para consultar este pedido.', 403, 'FORBIDDEN');
  }

  return res.status(200).json({ data: pedido });
}

async function atualizarStatus(req, res) {
  const result = await atualizarStatusPedidoUseCase({
    pedidoId: req.params.id,
    status: req.body.status,
    usuarioId: req.user.sub
  });
  return res.status(200).json({ data: result, message: 'Status do pedido atualizado' });
}

async function cancelar(req, res) {
  const result = await cancelarPedidoUseCase({
    pedidoId: req.params.id,
    usuarioId: req.user.sub,
    usuarioRole: req.user.role
  });
  return res.status(200).json({ data: result, message: 'Pedido cancelado com sucesso' });
}

module.exports = { criar, listar, consultar, atualizarStatus, cancelar };
