const { Client } = require('@elastic/elasticsearch');
const { metrics } = require('shared');
const config = require('../config');
const dbRepository = require('../repositories/db');
const { createValidationError } = require('../errors');

const esClient = new Client({
  node: config.elasticsearch.node,
  auth: config.elasticsearch.auth,
  tls: {
    rejectUnauthorized: false,
  },
});

// Initialize indices and load seed products into ES
async function initES() {
  // Start RabbitMQ metrics polling independently of Elasticsearch status
  pollRabbitMQLag();

  try {
    console.log('[Search Service] Connecting to Elasticsearch...');
    const health = await esClient.cluster.health({});
    console.log('[Search Service] Elasticsearch health:', health.status);

    // 1. Assert 'products' index
    const existsProducts = await esClient.indices.exists({ index: 'products' });
    if (!existsProducts) {
      await esClient.indices.create({ index: 'products' });
      console.log("[Search Service] Created index: 'products'");
    }

    // 2. Assert 'orders' index
    const existsOrders = await esClient.indices.exists({ index: 'orders' });
    if (!existsOrders) {
      await esClient.indices.create({ index: 'orders' });
      console.log("[Search Service] Created index: 'orders'");
    }

    // 3. Sync initial products from Postgres to Elasticsearch
    const products = await dbRepository.getAllProducts();
    for (const p of products) {
      await esClient.index({
        index: 'products',
        id: p.id.toString(),
        document: {
          id: p.id,
          name: p.name,
          price: parseFloat(p.price),
        },
      });
    }
    console.log(`[Search Service] Synced ${products.length} products to Elasticsearch.`);
  } catch (err) {
    console.error('[Search Service] Elasticsearch initialization failed:', err.message);
  }
}

// Poll RabbitMQ Management API for queue lengths to export as Prometheus metrics
function pollRabbitMQLag() {
  const authHeader = 'Basic ' + Buffer.from('guest:guest').toString('base64');
  console.log('[Search Service] Initialized RabbitMQ queue lag exporter polling every 5s.');

  setInterval(async () => {
    try {
      const response = await fetch('http://127.0.0.1:15672/api/queues', {
        headers: { 'Authorization': authHeader }
      });
      if (response.ok) {
        const queues = await response.json();
        for (const q of queues) {
          metrics.rabbitmqConsumerLagGauge.labels(q.name).set(q.messages || 0);
        }
      }
    } catch (err) {
      console.error('[Search Service] Error polling RabbitMQ lag metrics:', err.message);
    }
  }, 5000);
}

// Sync single order to ES
async function indexOrder(orderId) {
  const order = await dbRepository.getOrderDetailsForSync(orderId);

  if (!order) {
    console.warn(`[Search Service] Order ${orderId} not found in DB to sync.`);
    return;
  }

  await esClient.index({
    index: 'orders',
    id: orderId,
    document: {
      id: orderId,
      product_id: order.product_id,
      product_name: order.product_name,
      quantity: order.quantity,
      total_price: parseFloat(order.total_price),
      status: order.status,
      client_token: order.client_token,
      created_at: order.created_at,
    },
  });

  console.log(`[Search Service] Successfully indexed order ${orderId} in ES.`);
}

// Search operations
async function search(q, type = 'products') {
  if (!q) {
    throw createValidationError('Missing search query "q".');
  }

  if (type !== 'products' && type !== 'orders') {
    throw createValidationError('Invalid search type. Use "products" or "orders".');
  }

  let queryBody;
  if (type === 'products') {
    queryBody = {
      query: {
        match: {
          name: {
            query: q,
            fuzziness: 'AUTO',
          },
        },
      },
    };
  } else {
    queryBody = {
      query: {
        multi_match: {
          query: q,
          fields: ['id^3', 'product_name^2', 'status', 'client_token'],
          fuzziness: 'AUTO',
        },
      },
    };
  }

  const result = await esClient.search({
    index: type,
    body: queryBody,
  });

  const hits = result.hits.hits.map(h => h._source);
  return {
    type,
    query: q,
    total: result.hits.total.value || hits.length,
    results: hits,
  };
}

module.exports = {
  initES,
  indexOrder,
  search,
};
