const express = require('express');
const { redis, metrics, logger } = require('shared');
const config = require('./config');
const routes = require('./routes');
const subscribers = require('./subscribers/order');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

// Prometheus metrics collection
app.use(metrics.metricsMiddleware);

// Mount routes
app.use('/', routes);

// Centralized error handling middleware
app.use(errorHandler);

// Scrape metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    const data = await metrics.getMetrics();
    res.set('Content-Type', metrics.contentType);
    res.end(data);
  } catch (err) {
    res.status(500).send(err);
  }
});

// Initialize connections and start server
async function startServer() {
  try {
    await redis.connectRedis();
    await logger.logSystem('Order Service', 'INFO', 'Redis connection established.');
    
    // Start RabbitMQ subscribers
    await subscribers.start();
    
    app.listen(config.port, () => {
      logger.logSystem('Order Service', 'INFO', `Order Service running on port ${config.port}`);
    });
  } catch (err) {
    await logger.logSystem('Order Service', 'ERROR', `Bootstrap Failed: ${err.message}`);
    process.exit(1);
  }
}

startServer();
