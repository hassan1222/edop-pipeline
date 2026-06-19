const db = require('./db');
const redis = require('./redis');
const rabbitmq = require('./rabbitmq');
const metrics = require('./metrics');
const logger = require('./logger');

module.exports = {
  db,
  redis,
  rabbitmq,
  metrics,
  logger,
};
