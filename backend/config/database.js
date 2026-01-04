const { Pool } = require('pg');
require('dotenv').config();

// Database configuration from .env file (Supabase PostgreSQL)
// Prefer NON_POOLING for direct connections (more reliable SSL handling)
let connectionString = process.env.POSTGRES_URL_NON_POOLING || 
                       process.env.POSTGRES_URL || 
                       process.env.POSTGRES_PRISMA_URL || 
                       process.env.DATABASE_URL;

// Remove sslmode from connection string - we'll handle SSL via config
if (connectionString && connectionString.includes('sslmode=')) {
  connectionString = connectionString.replace(/[?&]sslmode=[^&]*/g, '');
  // Clean up any double ? or trailing &
  connectionString = connectionString.replace(/\?&/g, '?').replace(/[?&]$/, '');
}

// For Supabase connections, ALWAYS use SSL with rejectUnauthorized: false
// This is required because Supabase uses self-signed certificates
const isSupabase = connectionString && (
  connectionString.includes('supabase') || 
  connectionString.includes('pooler.supabase.com')
);

// SSL configuration - ALWAYS use for Supabase with rejectUnauthorized: false
const sslConfig = isSupabase ? {
  rejectUnauthorized: false // Accept self-signed certificates (REQUIRED for Supabase)
} : false;

const dbConfig = {
  connectionString: connectionString,
  ssl: sslConfig,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000, // Increased timeout for initial connection
};

// Create connection pool (will be set after connection test)
let pool = new Pool(dbConfig);

// Test database connection
const testConnection = async () => {
  if (!connectionString) {
    console.error('❌ No database connection string found in .env file');
    console.error('💡 Please set POSTGRES_URL, POSTGRES_PRISMA_URL, POSTGRES_URL_NON_POOLING, or DATABASE_URL');
    return;
  }

  try {
    await pool.query('SELECT NOW()');
    console.log('✅ Database connected successfully to Supabase');
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    
    // If still getting SSL errors, try recreating pool with explicit SSL config
    if (error.message.includes('certificate') || error.message.includes('SSL')) {
      console.log('⚠️  Applying SSL fix for self-signed certificates...');
      try {
        await pool.end();
        // Force SSL with rejectUnauthorized: false
        const fixedConfig = {
          ...dbConfig,
          ssl: {
            rejectUnauthorized: false
          }
        };
        pool = new Pool(fixedConfig);
        await pool.query('SELECT NOW()');
        console.log('✅ Database connected successfully (SSL certificate accepted)');
      } catch (retryError) {
        console.error('❌ Connection failed:', retryError.message);
        console.error('💡 Please verify your .env file has the correct POSTGRES_URL');
        console.error('💡 Connection string:', connectionString.substring(0, 50) + '...');
      }
    } else {
      console.error('💡 Please check your .env file and database connection string');
      console.error('💡 Make sure POSTGRES_URL is set correctly');
    }
  }
};

testConnection();

// Helper function to convert MySQL ? placeholders to PostgreSQL $1, $2, etc.
function convertQuery(sql, params = []) {
  let paramIndex = 1;
  const convertedSql = sql.replace(/\?/g, () => `$${paramIndex++}`);
  return { sql: convertedSql, params };
}

// Helper function to execute queries (automatically converts MySQL to PostgreSQL syntax)
const query = async (text, params = []) => {
  try {
    // Convert MySQL ? placeholders to PostgreSQL $1, $2, etc.
    const { sql, params: convertedParams } = convertQuery(text, params);
    const result = await pool.query(sql, convertedParams);
    return result.rows;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Helper function for transactions
const transaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  query,
  transaction
};
