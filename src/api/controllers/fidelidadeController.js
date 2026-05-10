const prisma = require('../../infrastructure/prisma/client');
const AppError = require('../../shared/errors/AppError');
const { logAction } = require('../../infrastructure/services/auditService');

async function saldo(req, res) {
  const fidelidade = await prisma.fidelidade.findUnique({ where: { usuarioId: req.user.sub } });
  if (!fidelidade || !fidelidade.consentimento) {
    throw new AppError('Cliente sem consentimento para fidelidade.', 403, 'FIDELIDADE_SEM_CONSENTIMENTO');
  }

  return res.status(200).json({ data: { usuarioId: req.user.sub, pontos: fidelidade.pontos } });
}

async function resgatar(req, res) {
  const { pontos } = req.body;
  const fidelidade = await prisma.fidelidade.findUnique({ where: { usuarioId: req.user.sub } });

  if (!fidelidade || !fidelidade.consentimento) {
    throw new AppError('Cliente sem consentimento para fidelidade.', 403, 'FIDELIDADE_SEM_CONSENTIMENTO');
  }

  if (fidelidade.pontos < pontos) {
    throw new AppError('Saldo de pontos insuficiente.', 409, 'PONTOS_INSUFICIENTES');
  }

  const atualizado = await prisma.fidelidade.update({
    where: { usuarioId: req.user.sub },
    data: { pontos: { decrement: pontos } }
  });

  await logAction({
    usuarioId: req.user.sub,
    acao: 'RESGATAR_PONTOS_FIDELIDADE',
    entidade: 'Fidelidade',
    entidadeId: atualizado.id,
    payload: { pontosResgatados: pontos, saldoAtual: atualizado.pontos }
  });

  return res.status(200).json({ data: { pontosResgatados: pontos, saldoAtual: atualizado.pontos }, message: 'Resgate realizado com sucesso' });
}

module.exports = { saldo, resgatar };
