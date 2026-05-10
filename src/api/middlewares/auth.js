const { verifyToken } = require('../../config/jwt');
const AppError = require('../../shared/errors/AppError');

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Token ausente.', 401, 'UNAUTHORIZED'));
  }

  try {
    const token = header.split(' ')[1];
    req.user = verifyToken(token);
    return next();
  } catch {
    return next(new AppError('Token inválido ou expirado.', 401, 'UNAUTHORIZED'));
  }
}

module.exports = authMiddleware;
