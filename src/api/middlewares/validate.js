const AppError = require('../../shared/errors/AppError');

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({ body: req.body, params: req.params, query: req.query });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        issue: issue.message
      }));
      return next(new AppError('Dados inválidos.', 422, 'VALIDATION_ERROR', details));
    }

    // Mantém os dados já validados/coagidos disponíveis para os controllers.
    req.validated = result.data;
    if (result.data.body) req.body = result.data.body;
    if (result.data.params) req.params = result.data.params;
    if (result.data.query) req.query = result.data.query;

    return next();
  };
}

module.exports = validate;
