const prisma = require('../../infrastructure/prisma/client');
const { criarUsuarioUseCase } = require('../../application/useCases/usuarios/criarUsuarioUseCase');
const AppError = require('../../shared/errors/AppError');

async function criar(req, res) {
  const result = await criarUsuarioUseCase({ ...req.body, role: 'CLIENTE' });
  return res.status(201).json({ data: result, message: 'Usuário cadastrado com sucesso' });
}

async function criarColaborador(req, res) {
  if (req.user.role === 'GERENTE' && ['GERENTE', 'ADMIN'].includes(req.body.role)) {
    throw new AppError('Gerente não pode criar perfis gerenciais ou administrativos.', 403, 'FORBIDDEN');
  }

  const result = await criarUsuarioUseCase(req.body);
  return res.status(201).json({ data: result, message: 'Usuário operacional cadastrado com sucesso' });
}

async function me(req, res) {
  const user = await prisma.usuario.findUnique({ where: { id: req.user.sub } });
  if (!user) throw new AppError('Usuário não encontrado.', 404, 'USUARIO_NAO_ENCONTRADO');

  return res.status(200).json({
    data: {
      id: user.id,
      nome: user.nome,
      email: user.email,
      role: user.role,
      consentimentoLGPD: user.consentimentoLGPD
    }
  });
}

async function listar(req, res) {
  const { page, limit, role } = req.query;
  const where = role ? { role } : {};

  const [data, total] = await Promise.all([
    prisma.usuario.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      select: { id: true, nome: true, email: true, role: true, consentimentoLGPD: true, createdAt: true }
    }),
    prisma.usuario.count({ where })
  ]);

  return res.status(200).json({ data, meta: { page, limit, total } });
}

module.exports = { criar, criarColaborador, me, listar };
