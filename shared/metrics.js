const promClient = require('prom-client');

// Initialize registry
const registry = new promClient.Registry();

// Collect default system metrics
promClient.collectDefaultMetrics({ register: registry });

// Custom business metrics
const ordersCounter = new promClient.Counter({
  name: 'edop_orders_total',
  help: 'Total number of orders processed in the system',
  labelNames: ['status'],
});
registry.registerMetric(ordersCounter);

const revenueCounter = new promClient.Counter({
  name: 'edop_revenue_total',
  help: 'Total revenue processed in the system',
  labelNames: ['currency'],
});
registry.registerMetric(revenueCounter);

const paymentRetriesCounter = new promClient.Counter({
  name: 'edop_payment_retries_total',
  help: 'Total payment retry events',
  labelNames: ['order_id'],
});
registry.registerMetric(paymentRetriesCounter);

const inventoryRollbackCounter = new promClient.Counter({
  name: 'edop_inventory_rollback_total',
  help: 'Total inventory rollback (Saga) executions',
  labelNames: ['reason'],
});
registry.registerMetric(inventoryRollbackCounter);

const rabbitmqConsumerLagGauge = new promClient.Gauge({
  name: 'edop_rabbitmq_consumer_lag',
  help: 'Number of messages pending in RabbitMQ queues',
  labelNames: ['queue'],
});
registry.registerMetric(rabbitmqConsumerLagGauge);

// Message stream metrics (Golden Signals)
const messageProcessingDurationSeconds = new promClient.Histogram({
  name: 'edop_message_processing_duration_seconds',
  help: 'Time taken to execute message consumer callback',
  labelNames: ['queue', 'routing_key'],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});
registry.registerMetric(messageProcessingDurationSeconds);

const messageStreamLatencySeconds = new promClient.Histogram({
  name: 'edop_message_stream_latency_seconds',
  help: 'Time elapsed from event publication to final processing completion',
  labelNames: ['queue', 'routing_key'],
  buckets: [0.1, 0.3, 0.5, 1, 2.5, 5, 10],
});
registry.registerMetric(messageStreamLatencySeconds);

const messageProcessedTotal = new promClient.Counter({
  name: 'edop_message_processed_total',
  help: 'Total number of messages processed by queues',
  labelNames: ['queue', 'routing_key', 'status'],
});
registry.registerMetric(messageProcessedTotal);

const messageErrorsTotal = new promClient.Counter({
  name: 'edop_message_errors_total',
  help: 'Total number of message processing errors',
  labelNames: ['queue', 'routing_key'],
});
registry.registerMetric(messageErrorsTotal);

// HTTP latency metrics
const httpRequestDurationMicroseconds = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 1, 2, 5],
});
registry.registerMetric(httpRequestDurationMicroseconds);

// Express middleware to track latency
function metricsMiddleware(req, res, next) {
  const start = process.hrtime();
  res.on('finish', () => {
    const diff = process.hrtime(start);
    const duration = diff[0] + diff[1] / 1e9;
    
    // Ignore metrics endpoint scraping to avoid noise
    if (req.route && req.route.path !== '/metrics') {
      httpRequestDurationMicroseconds
        .labels(req.method, req.route.path, res.statusCode)
        .observe(duration);
    }
  });
  next();
}

// Metrics endpoint handler
function metricsEndpoint(req, res) {
  res.set('Content-Type', registry.contentType);
  registry.register.metrics().then(data => res.status(200).send(data)).catch(err => res.status(500).send(err));
}

module.exports = {
  registry,
  ordersCounter,
  revenueCounter,
  paymentRetriesCounter,
  inventoryRollbackCounter,
  rabbitmqConsumerLagGauge,
  messageProcessingDurationSeconds,
  messageStreamLatencySeconds,
  messageProcessedTotal,
  messageErrorsTotal,
  metricsMiddleware,
  // We expose registry metrics getter
  getMetrics: () => registry.metrics(),
  contentType: registry.contentType,
};
