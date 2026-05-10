const bcrypt = require('bcrypt');
const prisma = require('../../../infrastructure/prisma/client');
const AppError = require('../../../shared/errors/AppError');

async function criarUsuarioUseCase({ nome, email, senha, consentimentoLGPD = false, role = 'CLIENTE' }) {
  const exists = await prisma.usuario.findUnique({ where: { email } });
  if (exists) throw new AppError('E-mail já cadastrado.', 409, 'EMAIL_JA_CADASTRADO');

  const senhaHash = await bcrypt.hash(senha, 10);
  const isCliente = role === 'CLIENTE';

  const user = await prisma.usuario.create({
    data: {
      nome,
      email,
      senhaHash,
      role,
      consentimentoLGPD: isCliente ? consentimentoLGPD : false,
      ...(isCliente ? { fidelidade: { create: { pontos: 0, consentimento: consentimentoLGPD } } } : {})
    }
  });

  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    role: user.role,
    consentimentoLGPD: user.consentimentoLGPD
  };
}

module.exports = { criarUsuarioUseCase };
