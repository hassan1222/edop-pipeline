const { logger } = require('shared');
const { AppError } = require('../errors');

async function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const errorName = err.name || 'InternalServerError';
  const errorMessage = err.message || 'An unexpected error occurred.';
  const details = err.details || null;

  // Log system error
  try {
    await logger.logSystem(
      'Order Service', 
      statusCode >= 500 ? 'ERROR' : 'WARN', 
      `${errorName} [${req.method} ${req.originalUrl}]: ${errorMessage}`
    );
  } catch (logErr) {
    console.error('Failed to write to system logs:', logErr.message);
  }

  // If response headers are already sent, delegate to default Express handler
  if (res.headersSent) {
    return next(err);
  }

  res.status(statusCode).json({
    error: errorName,
    message: errorMessage,
    ...(details && { details }),
  });
}

module.exports = errorHandler;
