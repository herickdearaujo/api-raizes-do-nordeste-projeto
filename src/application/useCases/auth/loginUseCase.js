const bcrypt = require('bcrypt');
const prisma = require('../../../infrastructure/prisma/client');
const { signToken } = require('../../../config/jwt');
const AppError = require('../../../shared/errors/AppError');

async function loginUseCase({ email, senha }) {
  const user = await prisma.usuario.findUnique({ where: { email } });

  if (!user) throw new AppError('Credenciais inválidas.', 401, 'INVALID_CREDENTIALS');

  const valid = await bcrypt.compare(senha, user.senhaHash);
  if (!valid) throw new AppError('Credenciais inválidas.', 401, 'INVALID_CREDENTIALS');

  const accessToken = signToken({ sub: user.id, email: user.email, role: user.role });

  return {
    accessToken,
    user: { id: user.id, nome: user.nome, email: user.email, role: user.role }
  };
}

module.exports = { loginUseCase };
