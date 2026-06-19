const express = require('express');
const { metrics, logger, redis } = require('shared');
const config = require('./config');
const subscribers = require('./subscribers/notification');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

// Scrape metrics
app.use(metrics.metricsMiddleware);

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    const data = await metrics.getMetrics();
    res.set('Content-Type', metrics.contentType);
    res.end(data);
  } catch (err) {
    res.status(500).send(err);
  }
});

// Centralized error handling middleware
app.use(errorHandler);

// Bootstrap dependencies
async function startServer() {
  try {
    await redis.connectRedis();
    await logger.logSystem('Notification Service', 'INFO', 'Redis connection established.');
    await subscribers.start();
    
    app.listen(config.port, () => {
      logger.logSystem('Notification Service', 'INFO', `Notification Service running on port ${config.port}`);
    });
  } catch (err) {
    logger.logSystem('Notification Service', 'ERROR', `Bootstrap Failed: ${err.message}`);
    process.exit(1);
  }
}

startServer();
