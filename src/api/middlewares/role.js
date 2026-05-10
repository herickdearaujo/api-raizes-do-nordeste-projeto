const AppError = require('../../shared/errors/AppError');

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new AppError('Usuário não autenticado.', 401, 'UNAUTHORIZED'));

    if (!roles.includes(req.user.role)) {
      return next(new AppError('Sem permissão para executar esta operação.', 403, 'FORBIDDEN'));
    }

    return next();
  };
}

module.exports = requireRole;
