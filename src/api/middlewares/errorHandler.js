function mapPrismaError(err) {
  if (err.code === 'P2002') {
    return {
      statusCode: 409,
      error: 'CONSTRAINT_UNIQUE_VIOLATION',
      message: 'Registro duplicado para campo com restrição única.',
      details: [{ field: Array.isArray(err.meta?.target) ? err.meta.target.join(',') : 'unique', issue: 'valor já utilizado' }]
    };
  }

  if (err.code === 'P2003') {
    return {
      statusCode: 409,
      error: 'CONSTRAINT_FOREIGN_KEY_VIOLATION',
      message: 'Referência inválida para outro registro.',
      details: [{ field: err.meta?.field_name || 'foreignKey', issue: 'registro relacionado não encontrado' }]
    };
  }

  if (err.code === 'P2025') {
    return {
      statusCode: 404,
      error: 'REGISTRO_NAO_ENCONTRADO',
      message: 'Registro não encontrado para atualização ou remoção.',
      details: []
    };
  }

  return null;
}

function errorHandler(err, req, res, next) {
  const prismaError = mapPrismaError(err);
  const statusCode = err.statusCode || prismaError?.statusCode || 500;

  return res.status(statusCode).json({
    error: err.error || prismaError?.error || 'INTERNAL_SERVER_ERROR',
    message: err.message || prismaError?.message || 'Erro inesperado.',
    details: err.details || prismaError?.details || [],
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
    requestId: req.headers['x-request-id'] || null
  });
}

module.exports = errorHandler;
