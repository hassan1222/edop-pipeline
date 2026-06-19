const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });

module.exports = {
  port: process.env.PAYMENT_PORT || 8003,
  retryLimit: 3,
};
