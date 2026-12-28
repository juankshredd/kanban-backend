const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false,
});

// Si la base corta una conexión inactiva del pool, `pg` emite 'error' acá; sin
// este handler Node termina el proceso. El pool descarta esa conexión solo.
pool.on('error', (error) => {
  console.error('Idle database connection error:', error.message);
});

module.exports = pool;