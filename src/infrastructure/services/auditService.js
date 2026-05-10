const prisma = require('../prisma/client');

async function logAction({ usuarioId = null, acao, entidade, entidadeId = null, payload = null }) {
  // Auditoria mínima para ações sensíveis.
  return prisma.logAuditoria.create({
    data: { usuarioId, acao, entidade, entidadeId, payload }
  });
}

module.exports = { logAction };
