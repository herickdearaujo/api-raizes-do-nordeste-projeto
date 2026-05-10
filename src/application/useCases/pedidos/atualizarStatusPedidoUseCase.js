const prisma = require('../../../infrastructure/prisma/client');
const AppError = require('../../../shared/errors/AppError');
const { TRANSICOES_VALIDAS } = require('../../../domain/enums/pedidoStatus');
const { logAction } = require('../../../infrastructure/services/auditService');

async function atualizarStatusPedidoUseCase({ pedidoId, status, usuarioId }) {
  const pedido = await prisma.pedido.findUnique({ where: { id: pedidoId } });
  if (!pedido) throw new AppError('Pedido não encontrado.', 404, 'PEDIDO_NAO_ENCONTRADO');

  const permitidos = TRANSICOES_VALIDAS[pedido.status] || [];
  if (!permitidos.includes(status)) {
    throw new AppError('Transição de status inválida.', 409, 'TRANSICAO_INVALIDA', [
      { field: 'status', issue: `Não é possível mover de ${pedido.status} para ${status}` }
    ]);
  }

  const atualizado = await prisma.pedido.update({ where: { id: pedidoId }, data: { status } });

  await logAction({
    usuarioId,
    acao: 'ATUALIZAR_STATUS_PEDIDO',
    entidade: 'Pedido',
    entidadeId: pedidoId,
    payload: { statusAnterior: pedido.status, statusAtual: status }
  });

  return { pedidoId: atualizado.id, status: atualizado.status };
}

module.exports = { atualizarStatusPedidoUseCase };
