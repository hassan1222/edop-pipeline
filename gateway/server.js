const express = require('express');
const cors = require('cors');
const { redis, metrics, logger } = require('shared');
const config = require('./config');
const rateLimiter = require('./middleware/rateLimiter');
const authRouter = require('./routes/auth');
const proxyRouter = require('./routes/proxy');

const app = express();

app.use(cors());
app.use(express.json());

// Prometheus Metrics Middleware
app.use(metrics.metricsMiddleware);

// Initialize Redis connection
redis.connectRedis()
  .then(() => logger.logSystem('API Gateway', 'INFO', 'Redis connection established.'))
  .catch(err => logger.logSystem('API Gateway', 'ERROR', `Failed to connect to Redis: ${err.message}`));

// Apply global rate limiter
app.use(rateLimiter);

// Register routes
app.use('/api/auth', authRouter);
app.use('/api', proxyRouter);

// Observability metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    const data = await metrics.getMetrics();
    res.set('Content-Type', metrics.contentType);
    res.end(data);
  } catch (err) {
    res.status(500).send(err);
  }
});

// Boot server
app.listen(config.port, () => {
  logger.logSystem('API Gateway', 'INFO', `API Gateway service running on port ${config.port}`);
});
