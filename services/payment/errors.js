function createAppError(message, statusCode = 500) {
  const err = new Error(message);
  err.name = 'AppError';
  err.statusCode = statusCode;
  return err;
}

function createNotFoundError(message = 'Resource not found') {
  const err = new Error(message);
  err.name = 'NotFoundError';
  err.statusCode = 404;
  return err;
}

function createConflictError(message = 'Resource conflict') {
  const err = new Error(message);
  err.name = 'ConflictError';
  err.statusCode = 409;
  return err;
}

function createValidationError(message = 'Validation error', details = null) {
  const err = new Error(message);
  err.name = 'ValidationError';
  err.statusCode = 400;
  err.details = details;
  return err;
}

module.exports = {
  createAppError,
  createNotFoundError,
  createConflictError,
  createValidationError,
};
