const prisma = require('../../infrastructure/prisma/client');
const AppError = require('../../shared/errors/AppError');
const { processarPagamentoUseCase } = require('../../application/useCases/pagamentos/processarPagamentoUseCase');

async function processar(req, res) {
  const result = await processarPagamentoUseCase({
    ...req.body,
    usuarioId: req.user.sub,
    usuarioRole: req.user.role
  });
  return res.status(200).json({ data: result, message: 'Pagamento mock processado' });
}

async function consultar(req, res) {
  const pagamento = await prisma.pagamento.findUnique({
    where: { id: req.params.id },
    include: { pedido: { select: { id: true, clienteId: true, unidadeId: true, canalPedido: true, status: true } } }
  });
  if (!pagamento) throw new AppError('Pagamento não encontrado.', 404, 'PAGAMENTO_NAO_ENCONTRADO');

  if (req.user.role === 'CLIENTE' && pagamento.pedido.clienteId !== req.user.sub) {
    throw new AppError('Sem permissão para consultar este pagamento.', 403, 'FORBIDDEN');
  }

  return res.status(200).json({ data: pagamento });
}

module.exports = { processar, consultar };
