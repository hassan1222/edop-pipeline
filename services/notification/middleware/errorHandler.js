const { logger } = require('shared');

async function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const errorName = err.name || 'InternalServerError';
  const errorMessage = err.message || 'An unexpected error occurred.';
  const details = err.details || null;

  try {
    await logger.logSystem(
      'Notification Service', 
      statusCode >= 500 ? 'ERROR' : 'WARN', 
      `${errorName} [${req.method} ${req.originalUrl}]: ${errorMessage}`
    );
  } catch (logErr) {
    console.error('Failed to write to system logs:', logErr.message);
  }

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
