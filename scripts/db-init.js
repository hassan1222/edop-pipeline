const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || 5432;
const dbUser = process.env.DB_USER || 'postgres';
const dbPassword = process.env.DB_PASSWORD || 'admin';
const dbName = process.env.DB_NAME || 'edop_db';

async function init() {
  console.log('Starting Database Initialization...');

  // 1. Connect to postgres default DB to check/create the target database
  const initClient = new Client({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: 'postgres',
  });

  try {
    await initClient.connect();
    console.log('Connected to default postgres database.');

    const res = await initClient.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]);
    if (res.rowCount === 0) {
      console.log(`Database "${dbName}" does not exist. Creating...`);
      // CREATE DATABASE cannot run inside a transaction block, pg library handles it automatically when run single query
      await initClient.query(`CREATE DATABASE ${dbName}`);
      console.log(`Database "${dbName}" created successfully.`);
    } else {
      console.log(`Database "${dbName}" already exists.`);
    }
  } catch (err) {
    console.error('Error checking/creating database:', err.message);
    process.exit(1);
  } finally {
    await initClient.end();
  }

  // 2. Connect to the edop_db and run the schema file
  const client = new Client({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: dbName,
  });

  try {
    await client.connect();
    console.log(`Connected to target database "${dbName}".`);

    const schemaPath = path.join(__dirname, '..', 'docs', 'db', 'schema.sql');
    console.log(`Reading schema from ${schemaPath}`);
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Applying database schema...');
    await client.query(schemaSql);
    console.log('Schema applied successfully.');

    // Migration: Add username column to orders if it does not exist, and drop sms_enabled
    console.log('Running schema migrations...');
    await client.query(`
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS username VARCHAR(50) DEFAULT 'guest';
    `);
    await client.query(`
      ALTER TABLE user_preferences DROP COLUMN IF EXISTS sms_enabled;
    `);
    console.log('Migrations completed.');

    // Seed default user preferences
    console.log('Seeding user preferences...');
    await client.query(`
      INSERT INTO user_preferences (username, email_enabled, push_enabled)
      VALUES ('admin', TRUE, TRUE)
      ON CONFLICT (username) DO NOTHING;
    `);
    await client.query(`
      INSERT INTO user_preferences (username, email_enabled, push_enabled)
      VALUES ('guest', FALSE, TRUE)
      ON CONFLICT (username) DO NOTHING;
    `);
    console.log('User preferences seeded.');

    // 3. Seed initial products if empty
    const productCheck = await client.query('SELECT COUNT(*) FROM products');
    const count = parseInt(productCheck.rows[0].count, 10);

    if (count === 0) {
      console.log('No products found. Seeding initial products & stock...');
      const seedProducts = [
        { name: 'Premium Wireless Laptop', price: 1299.99, stock: 25 },
        { name: 'Mechanical Gaming Keyboard', price: 89.50, stock: 50 },
        { name: 'Noise Cancelling Headphones', price: 199.00, stock: 15 },
        { name: 'UltraWide Gaming Monitor', price: 349.99, stock: 10 },
        { name: 'Ergonomic Office Chair', price: 249.95, stock: 5 }
      ];

      for (const p of seedProducts) {
        // Insert product
        const pRes = await client.query(
          'INSERT INTO products (name, price) VALUES ($1, $2) RETURNING id',
          [p.name, p.price]
        );
        const productId = pRes.rows[0].id;
        
        // Insert inventory
        await client.query(
          'INSERT INTO inventory (product_id, stock_level, version) VALUES ($1, $2, 1)',
          [productId, p.stock]
        );
        console.log(`Seeded: ${p.name} (ID: ${productId}) with ${p.stock} units.`);
      }
      console.log('Database seeding completed successfully.');
    } else {
      console.log('Products table already has data. Skipping seed.');
    }

  } catch (err) {
    console.error('Error applying schema and seeding:', err.message);
    process.exit(1);
  } finally {
    await client.end();
    console.log('Database initialization script completed.');
  }
}

init();
