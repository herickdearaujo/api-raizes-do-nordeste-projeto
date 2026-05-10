class AppError extends Error {
  constructor(message, statusCode = 400, error = 'BAD_REQUEST', details = []) {
    super(message);
    this.statusCode = statusCode;
    this.error = error;
    this.details = details;
  }
}

module.exports = AppError;
