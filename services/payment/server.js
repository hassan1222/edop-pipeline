const express = require('express');
const { metrics, logger } = require('shared');
const config = require('./config');
const subscribers = require('./subscribers/payment');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

// Scrape metrics duration
app.use(metrics.metricsMiddleware);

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

// Boot dependencies
async function startServer() {
  try {
    await subscribers.start();
    
    app.listen(config.port, () => {
      logger.logSystem('Payment Service', 'INFO', `Payment Service running on port ${config.port}`);
    });
  } catch (err) {
    logger.logSystem('Payment Service', 'ERROR', `Bootstrap Failed: ${err.message}`);
    process.exit(1);
  }
}

startServer();
