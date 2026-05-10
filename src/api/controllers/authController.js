const { loginUseCase } = require('../../application/useCases/auth/loginUseCase');

async function login(req, res) {
  const result = await loginUseCase(req.body);
  return res.status(200).json({ data: result, message: 'Login realizado com sucesso' });
}

module.exports = { login };
