const { createClient } = require('redis');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const client = createClient({
  url: redisUrl,
  RESP: 2,
});

client.on('error', (err) => {
  console.error('Redis client error:', err.message);
});

client.on('connect', () => {
  console.log('Redis client connecting...');
});

client.on('ready', () => {
  console.log('Redis client ready.');
});

// Immediately invoke connection
let connectionPromise = null;
function connectRedis() {
  if (!connectionPromise) {
    connectionPromise = client.connect();
  }
  return connectionPromise;
}

module.exports = {
  client,
  connectRedis,
};
