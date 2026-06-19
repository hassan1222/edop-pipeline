const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });

module.exports = {
  port: process.env.SEARCH_PORT || 8005,
  elasticsearch: {
    node: process.env.ELASTICSEARCH_URL || 'https://127.0.0.1:9200',
    auth: {
      username: process.env.ELASTICSEARCH_USER || 'elastic',
      password: process.env.ELASTICSEARCH_PASSWORD || 'admin',
    },
  },
};
