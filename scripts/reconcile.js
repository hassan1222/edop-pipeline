const { Client } = require('pg');
const { Client: ESClient } = require('@elastic/elasticsearch');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || 5432;
const dbUser = process.env.DB_USER || 'postgres';
const dbPassword = process.env.DB_PASSWORD || 'admin';
const dbName = process.env.DB_NAME || 'edop_db';

const esUrl = process.env.ELASTICSEARCH_URL || 'http://localhost:9200';
const rabbitmqUrl = 'http://localhost:15672/api/queues';

async function reconcile() {
  console.log('==================================================');
  console.log('   DAILY DATA RECONCILIATION RUN - EDOP PIPELINE   ');
  console.log('==================================================');
  console.log(`Timestamp: ${new Date().toISOString()}`);

  const pgClient = new Client({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: dbName,
  });

  const esClient = new ESClient({
    node: esUrl,
    auth: {
      username: process.env.ELASTICSEARCH_USER || 'elastic',
      password: process.env.ELASTICSEARCH_PASSWORD || 'admin',
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  try {
    // 1. Fetch PostgreSQL Metrics
    await pgClient.connect();
    console.log('[PG] Connected.');

    const pgOrdersRes = await pgClient.query('SELECT COUNT(*) FROM orders');
    const pgOrdersCount = parseInt(pgOrdersRes.rows[0].count, 10);

    const pgFulfilledRes = await pgClient.query("SELECT COUNT(*) FROM orders WHERE status = 'Fulfilled'");
    const pgFulfilledCount = parseInt(pgFulfilledRes.rows[0].count, 10);

    const pgFailedRes = await pgClient.query("SELECT COUNT(*) FROM orders WHERE status = 'Failed'");
    const pgFailedCount = parseInt(pgFailedRes.rows[0].count, 10);

    const pgTxRes = await pgClient.query('SELECT COUNT(*) FROM transactions');
    const pgTxCount = parseInt(pgTxRes.rows[0].count, 10);

    // 2. Fetch Elasticsearch Metrics
    console.log('[ES] Checking order indices...');
    let esOrdersCount = 0;
    const esOrdersExists = await esClient.indices.exists({ index: 'orders' });
    if (esOrdersExists) {
      const countRes = await esClient.count({ index: 'orders' });
      esOrdersCount = countRes.count;
    } else {
      console.warn('[ES] Orders index does not exist in Elasticsearch.');
    }

    // 3. Fetch RabbitMQ Queue Stats
    console.log('[RabbitMQ] Fetching queue volumes...');
    let rabbitReadyMessages = 0;
    let rabbitUnacknowledgedMessages = 0;
    
    try {
      const authHeader = 'Basic ' + Buffer.from('guest:guest').toString('base64');
      const response = await fetch(rabbitmqUrl, {
        headers: { 'Authorization': authHeader }
      });
      if (response.ok) {
        const queues = await response.json();
        for (const q of queues) {
          rabbitReadyMessages += (q.messages_ready || 0);
          rabbitUnacknowledgedMessages += (q.messages_unacknowledged || 0);
        }
      } else {
        console.warn(`[RabbitMQ] Failed to fetch queues: HTTP ${response.status}`);
      }
    } catch (err) {
      console.error('[RabbitMQ] Management API connection error:', err.message);
    }

    // 4. Print Comparison Table
    console.log('\n--------------------------------------------------');
    console.log('RECONCILIATION SUMMARY TABLE:');
    console.log('--------------------------------------------------');
    console.log(`PostgreSQL - Total Orders Persisted:  ${pgOrdersCount}`);
    console.log(`Elasticsearch - Total Orders Indexed:  ${esOrdersCount}`);
    console.log(`PostgreSQL - Fulfilled Orders:        ${pgFulfilledCount}`);
    console.log(`PostgreSQL - Failed Orders:           ${pgFailedCount}`);
    console.log(`PostgreSQL - Total Transactions:      ${pgTxCount}`);
    console.log(`RabbitMQ - Pending Queue Messages:    ${rabbitReadyMessages}`);
    console.log(`RabbitMQ - Unacked Queue Messages:    ${rabbitUnacknowledgedMessages}`);
    console.log('--------------------------------------------------');

    // 5. Run Inconsistency Verification checks
    console.log('\nRUNNING INTEGRITY VERIFICATION CHECKS:');
    console.log('--------------------------------------------------');
    let integrityAlerts = 0;

    // Check 1: PG Orders vs ES Orders
    if (pgOrdersCount !== esOrdersCount) {
      console.error(`🚨 ALERT: Inconsistency detected between PostgreSQL and Elasticsearch!`);
      console.error(`   -> PG has ${pgOrdersCount} orders, but ES has ${esOrdersCount} documents.`);
      integrityAlerts++;
    } else {
      console.log(`✓ DB & Search Index Match: Both have ${pgOrdersCount} orders.`);
    }

    // Check 2: Transaction Records vs Order States (Fulfillments + Failures)
    // Fulfills/Failures should correspond to completed transaction logs
    const completedOrdersCount = pgFulfilledCount + pgFailedCount;
    if (pgTxCount < completedOrdersCount) {
      console.warn(`⚠️ WARNING: Transaction count (${pgTxCount}) is less than completed orders (${completedOrdersCount}).`);
      console.warn(`   Some orders may have been updated manually or failed before transaction generation.`);
      integrityAlerts++;
    } else {
      console.log(`✓ Transaction Alignment: ${pgTxCount} transactions logged against ${completedOrdersCount} completed orders.`);
    }

    // Check 3: Active RabbitMQ backlogs
    if (rabbitReadyMessages > 0) {
      console.log(`ℹ INFO: There are ${rabbitReadyMessages} messages waiting in RabbitMQ queues.`);
    } else {
      console.log(`✓ Broker Queue Status: Clean. All queues are fully consumed.`);
    }

    console.log('--------------------------------------------------');
    if (integrityAlerts === 0) {
      console.log('💚 STATUS: 100% RECONCILIATION SUCCESSFUL. NO ANOMALIES FOUND.');
    } else {
      console.warn(`💛 STATUS: RECONCILIATION COMPLETED WITH ${integrityAlerts} ALERTS/WARNINGS.`);
    }
    console.log('==================================================');

  } catch (err) {
    console.error('Fatal error during reconciliation:', err.message);
  } finally {
    await pgClient.end();
  }
}

reconcile();
