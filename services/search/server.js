const express = require('express');
const { metrics, logger } = require('shared');
const config = require('./config');
const routes = require('./routes');
const searchService = require('./services/search');
const subscribers = require('./subscribers/search');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

// Scrape metrics
app.use(metrics.metricsMiddleware);

// Mount routing
app.use('/', routes);

// Centralized error handling middleware
app.use(errorHandler);

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    const data = await metrics.getMetrics();
    res.set('Content-Type', metrics.contentType);
    res.end(data);
  } catch (err) {
    res.status(500).send(err);
  }
});

// Boot dependencies
async function startServer() {
  try {
    // 1. Initialize Elasticsearch (check health, sync seed products)
    await searchService.initES();
    
    // 2. Start RabbitMQ subscribers
    await subscribers.start();
    
    app.listen(config.port, () => {
      logger.logSystem('Search Service', 'INFO', `Search Service running on port ${config.port}`);
    });
  } catch (err) {
    logger.logSystem('Search Service', 'ERROR', `Bootstrap Failed: ${err.message}`);
    process.exit(1);
  }
}

startServer();
