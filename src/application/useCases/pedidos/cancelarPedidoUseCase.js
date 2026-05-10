const prisma = require('../../../infrastructure/prisma/client');
const AppError = require('../../../shared/errors/AppError');
const { logAction } = require('../../../infrastructure/services/auditService');

const STATUS_CANCELAVEIS = ['AGUARDANDO_PAGAMENTO', 'PAGO', 'PREPARANDO'];

async function cancelarPedidoUseCase({ pedidoId, usuarioId, usuarioRole }) {
  const pedido = await prisma.pedido.findUnique({ where: { id: pedidoId }, include: { itens: true } });
  if (!pedido) throw new AppError('Pedido não encontrado.', 404, 'PEDIDO_NAO_ENCONTRADO');

  if (usuarioRole === 'CLIENTE' && pedido.clienteId !== usuarioId) {
    throw new AppError('Cliente só pode cancelar seus próprios pedidos.', 403, 'FORBIDDEN');
  }

  if (!STATUS_CANCELAVEIS.includes(pedido.status)) {
    throw new AppError('Pedido não pode ser cancelado neste status.', 409, 'PEDIDO_NAO_CANCELAVEL');
  }

  const atualizado = await prisma.$transaction(async (tx) => {
    const p = await tx.pedido.update({ where: { id: pedidoId }, data: { status: 'CANCELADO' } });

    // Devolve ao estoque os itens reservados no momento da criação do pedido.
    for (const item of pedido.itens) {
      await tx.estoque.update({
        where: { unidadeId_produtoId: { unidadeId: pedido.unidadeId, produtoId: item.produtoId } },
        data: { quantidade: { increment: item.quantidade } }
      });
    }

    return p;
  });

  await logAction({ usuarioId, acao: 'CANCELAR_PEDIDO', entidade: 'Pedido', entidadeId: pedidoId });
  return { pedidoId: atualizado.id, status: atualizado.status };
}

module.exports = { cancelarPedidoUseCase };
