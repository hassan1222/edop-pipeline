const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  port: process.env.GATEWAY_PORT || 8000,
  jwtSecret: process.env.JWT_SECRET || 'edop_jwt_secret_key_2026_super_secure',
  services: {
    order: 'http://127.0.0.1:8001',
    inventory: 'http://127.0.0.1:8002',
    payment: 'http://127.0.0.1:8003',
    notification: 'http://127.0.0.1:8004',
    search: 'http://127.0.0.1:8005',
  },
};
