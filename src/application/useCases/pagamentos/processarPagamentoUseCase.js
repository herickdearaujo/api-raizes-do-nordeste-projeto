const prisma = require('../../../infrastructure/prisma/client');
const AppError = require('../../../shared/errors/AppError');
const { processMockPayment } = require('../../../infrastructure/services/mockPaymentService');
const { logAction } = require('../../../infrastructure/services/auditService');

async function processarPagamentoUseCase({ pedidoId, formaPagamento, mockDecision, usuarioId, usuarioRole }) {
  const pedido = await prisma.pedido.findUnique({ where: { id: pedidoId }, include: { pagamento: true, itens: true } });
  if (!pedido) throw new AppError('Pedido não encontrado.', 404, 'PEDIDO_NAO_ENCONTRADO');

  if (usuarioRole === 'CLIENTE' && pedido.clienteId !== usuarioId) {
    throw new AppError('Cliente só pode pagar seus próprios pedidos.', 403, 'FORBIDDEN');
  }

  if (pedido.pagamento) {
    throw new AppError('Pagamento já processado para este pedido.', 409, 'PAGAMENTO_JA_PROCESSADO');
  }

  if (pedido.status !== 'AGUARDANDO_PAGAMENTO') {
    throw new AppError('Pedido não está aguardando pagamento.', 409, 'PEDIDO_NAO_AGUARDA_PAGAMENTO');
  }

  const resultado = processMockPayment({ pedidoId, valor: pedido.valorTotal, mockDecision });
  const novoStatus = resultado.status === 'APROVADO' ? 'PAGO' : 'REJEITADO';
  let pontosGerados = 0;

  const pagamento = await prisma.$transaction(async (tx) => {
    const pay = await tx.pagamento.create({
      data: {
        pedidoId,
        valor: pedido.valorTotal,
        formaPagamento,
        status: resultado.status,
        gatewayReference: resultado.gatewayReference,
        payloadResposta: resultado.payloadResposta
      }
    });

    await tx.pedido.update({ where: { id: pedidoId }, data: { status: novoStatus } });

    if (resultado.status === 'APROVADO') {
      pontosGerados = Math.floor(Number(pedido.valorTotal));
      if (pontosGerados > 0) {
        const fidelidade = await tx.fidelidade.findUnique({ where: { usuarioId: pedido.clienteId } });
        if (fidelidade?.consentimento) {
          await tx.fidelidade.update({ where: { usuarioId: pedido.clienteId }, data: { pontos: { increment: pontosGerados } } });
        } else {
          pontosGerados = 0;
        }
      }
    }

    if (resultado.status === 'REJEITADO') {
      // Libera o estoque reservado na criação do pedido, pois a venda não foi concluída.
      for (const item of pedido.itens) {
        await tx.estoque.update({
          where: { unidadeId_produtoId: { unidadeId: pedido.unidadeId, produtoId: item.produtoId } },
          data: { quantidade: { increment: item.quantidade } }
        });
      }
    }

    return pay;
  });

  await logAction({
    usuarioId,
    acao: 'PROCESSAR_PAGAMENTO_MOCK',
    entidade: 'Pagamento',
    entidadeId: pagamento.id,
    payload: { pedidoId, pagamentoStatus: pagamento.status, pedidoStatus: novoStatus, pontosGerados }
  });

  return {
    pagamentoId: pagamento.id,
    pedidoId,
    status: pagamento.status,
    pedidoStatus: novoStatus,
    gatewayReference: pagamento.gatewayReference,
    pontosGerados
  };
}

module.exports = { processarPagamentoUseCase };
