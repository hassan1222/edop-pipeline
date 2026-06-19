const db = require('./db');

async function logSystem(service, level, message) {
  const timestamp = new Date().toISOString();
  const formattedMsg = `[${timestamp}] [${service}] [${level}] ${message}`;

  if (level === 'ERROR') {
    console.error(formattedMsg);
  } else if (level === 'WARN') {
    console.warn(formattedMsg);
  } else {
    console.log(formattedMsg);
  }

  try {
    await db.query(
      'INSERT INTO system_logs (service, level, message) VALUES ($1, $2, $3)',
      [service, level, message]
    );
  } catch (err) {
    // Fail silently in service console if database logging is not ready or fails
    console.error(`[Logger] Failed to write system log to PostgreSQL:`, err.message);
  }
}

module.exports = {
  logSystem,
};
