const express = require('express');
const { redis, metrics, logger } = require('shared');
const config = require('./config');
const routes = require('./routes');
const subscribers = require('./subscribers/inventory');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

// Scrape latency metrics
app.use(metrics.metricsMiddleware);

// Mount routing
app.use('/', routes);

// Centralized error handling middleware
app.use(errorHandler);

// Prometheus scraping endpoint
app.get('/metrics', async (req, res) => {
  try {
    const data = await metrics.getMetrics();
    res.set('Content-Type', metrics.contentType);
    res.end(data);
  } catch (err) {
    res.status(500).send(err);
  }
});

// Bootstrap dependencies
async function startServer() {
  try {
    await redis.connectRedis();
    await logger.logSystem('Inventory Service', 'INFO', 'Redis connection established.');
    
    await subscribers.start();
    
    app.listen(config.port, () => {
      logger.logSystem('Inventory Service', 'INFO', `Inventory Service running on port ${config.port}`);
    });
  } catch (err) {
    await logger.logSystem('Inventory Service', 'ERROR', `Bootstrap Failed: ${err.message}`);
    process.exit(1);
  }
}

startServer();
