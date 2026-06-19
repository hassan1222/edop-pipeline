const amqp = require('amqplib');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const metrics = require('./metrics');

const rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://localhost';
const EXCHANGE_NAME = 'edop.orders';

let connection = null;
let channel = null;

async function getChannel() {
  if (channel) return channel;

  let retries = 5;
  while (retries > 0) {
    try {
      if (!connection) {
        connection = await amqp.connect(rabbitmqUrl);
        connection.on('error', (err) => {
          console.error('RabbitMQ connection error:', err.message);
          connection = null;
          channel = null;
        });
        connection.on('close', () => {
          console.warn('RabbitMQ connection closed. Reconnecting...');
          connection = null;
          channel = null;
        });
      }

      channel = await connection.createChannel();
      // Assert our topic exchange
      await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });
      console.log(`Connected to RabbitMQ and asserted Exchange: ${EXCHANGE_NAME}`);
      return channel;
    } catch (err) {
      console.error(`RabbitMQ connection failed. Retries left: ${retries - 1}. Error:`, err.message);
      retries -= 1;
      if (retries === 0) throw err;
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
}

async function publishEvent(routingKey, message) {
  try {
    const ch = await getChannel();
    // Inject publishedAt timestamp
    if (message && typeof message === 'object') {
      message.publishedAt = message.publishedAt || new Date().toISOString();
    }
    const payload = Buffer.from(JSON.stringify(message));
    ch.publish(EXCHANGE_NAME, routingKey, payload, { persistent: true });
    console.log(`[RabbitMQ] Published event: ${routingKey}`, message);
  } catch (err) {
    console.error(`[RabbitMQ] Error publishing event ${routingKey}:`, err.message);
    throw err;
  }
}

async function subscribeEvent(queueName, routingKeys, callback) {
  try {
    const ch = await getChannel();
    // Assert queue
    await ch.assertQueue(queueName, { durable: true });
    
    // Bind queue to each routing key
    for (const key of routingKeys) {
      await ch.bindQueue(queueName, EXCHANGE_NAME, key);
      console.log(`[RabbitMQ] Bound queue ${queueName} to routing key: ${key}`);
    }

    ch.consume(queueName, async (msg) => {
      if (msg !== null) {
        const startTime = process.hrtime();
        const routingKey = msg.fields.routingKey;
        try {
          const content = JSON.parse(msg.content.toString());
          console.log(`[RabbitMQ] Consumed event from ${queueName}: ${routingKey}`, content);
          
          await callback(content, routingKey);
          
          // Calculate consumer processing time (duration of callback)
          const diff = process.hrtime(startTime);
          const duration = diff[0] + diff[1] / 1e9;
          
          // Calculate message stream latency (time from publication to end of processing)
          let messageStreamLatency = 0;
          if (content.publishedAt) {
            messageStreamLatency = (Date.now() - new Date(content.publishedAt).getTime()) / 1000;
          }

          // Record metrics
          metrics.messageProcessedTotal.labels(queueName, routingKey, 'success').inc();
          metrics.messageProcessingDurationSeconds.labels(queueName, routingKey).observe(duration);
          if (messageStreamLatency > 0) {
            metrics.messageStreamLatencySeconds.labels(queueName, routingKey).observe(messageStreamLatency);
          }

          ch.ack(msg);
        } catch (err) {
          console.error(`[RabbitMQ] Error processing message in queue ${queueName}:`, err.message);
          
          // Record error metrics
          metrics.messageProcessedTotal.labels(queueName, routingKey, 'error').inc();
          metrics.messageErrorsTotal.labels(queueName, routingKey).inc();
          
          // Requeue if it's a temporary issue, otherwise reject/nack
          ch.nack(msg, false, false); 
        }
      }
    });
  } catch (err) {
    console.error(`[RabbitMQ] Error subscribing to queue ${queueName}:`, err.message);
    throw err;
  }
}

module.exports = {
  getChannel,
  publishEvent,
  subscribeEvent,
  EXCHANGE_NAME,
};
