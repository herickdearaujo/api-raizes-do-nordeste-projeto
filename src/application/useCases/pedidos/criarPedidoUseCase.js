const prisma = require('../../../infrastructure/prisma/client');
const AppError = require('../../../shared/errors/AppError');
const { logAction } = require('../../../infrastructure/services/auditService');

async function criarPedidoUseCase({ clienteId, unidadeId, canalPedido, itens, usuarioId, usuarioRole }) {
  if (usuarioRole === 'CLIENTE' && clienteId !== usuarioId) {
    throw new AppError('Cliente só pode criar pedidos para si próprio.', 403, 'FORBIDDEN');
  }

  const cliente = await prisma.usuario.findUnique({ where: { id: clienteId } });
  if (!cliente || cliente.role !== 'CLIENTE') throw new AppError('Cliente não encontrado.', 404, 'CLIENTE_NAO_ENCONTRADO');

  const unidade = await prisma.unidade.findUnique({ where: { id: unidadeId } });
  if (!unidade || !unidade.ativa) throw new AppError('Unidade não encontrada ou inativa.', 404, 'UNIDADE_NAO_ENCONTRADA');

  const pedido = await prisma.$transaction(async (tx) => {
    let valorTotal = 0;
    const itensCalculados = [];

    for (const [index, item] of itens.entries()) {
      const produto = await tx.produto.findUnique({ where: { id: item.produtoId } });
      if (!produto || !produto.ativo) {
        throw new AppError('Produto não encontrado ou inativo.', 404, 'PRODUTO_NAO_ENCONTRADO', [
          { field: `itens[${index}].produtoId`, issue: 'Produto inexistente ou inativo' }
        ]);
      }

      const estoque = await tx.estoque.findUnique({
        where: { unidadeId_produtoId: { unidadeId, produtoId: item.produtoId } }
      });

      const disponivel = estoque?.quantidade || 0;
      if (disponivel < item.quantidade) {
        throw new AppError('Não há quantidade suficiente para um ou mais itens.', 409, 'ESTOQUE_INSUFICIENTE', [
          { field: `itens[${index}].quantidade`, issue: `Disponível: ${disponivel}` }
        ]);
      }

      const updateResult = await tx.estoque.updateMany({
        where: { unidadeId, produtoId: item.produtoId, quantidade: { gte: item.quantidade } },
        data: { quantidade: { decrement: item.quantidade } }
      });

      if (updateResult.count !== 1) {
        throw new AppError('Estoque insuficiente no momento da criação do pedido.', 409, 'ESTOQUE_INSUFICIENTE', [
          { field: `itens[${index}].quantidade`, issue: 'Saldo alterado por outra operação concorrente' }
        ]);
      }

      const precoUnitario = Number(produto.preco);
      valorTotal += precoUnitario * item.quantidade;
      itensCalculados.push({ produtoId: produto.id, quantidade: item.quantidade, precoUnitario });
    }

    return tx.pedido.create({
      data: {
        clienteId,
        unidadeId,
        canalPedido,
        status: 'AGUARDANDO_PAGAMENTO',
        valorTotal,
        itens: { create: itensCalculados }
      },
      include: { itens: true }
    });
  });

  await logAction({
    usuarioId,
    acao: 'CRIAR_PEDIDO',
    entidade: 'Pedido',
    entidadeId: pedido.id,
    payload: { canalPedido, unidadeId, valorTotal: Number(pedido.valorTotal) }
  });

  return {
    pedidoId: pedido.id,
    status: pedido.status,
    canalPedido: pedido.canalPedido,
    valorTotal: Number(pedido.valorTotal)
  };
}

module.exports = { criarPedidoUseCase };
