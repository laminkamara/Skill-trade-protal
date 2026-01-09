const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

async function addLocationColumn() {
  let pool;
  
  try {
    pool = new Pool({
      connectionString: process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_PRISMA_URL,
      ssl: {
        rejectUnauthorized: false
      }
    });

    console.log('✅ Connected to database');

    // Read migration file
    const migrationPath = path.join(__dirname, '../database/add_location_to_users.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    // Execute migration
    await pool.query(migrationSQL);
    console.log('✅ Location column added successfully!');

  } catch (error) {
    if (error.message.includes('already exists') || error.message.includes('duplicate')) {
      console.log('✅ Location column already exists');
    } else {
      console.error('❌ Error adding location column:', error.message);
      process.exit(1);
    }
  } finally {
    if (pool) {
      await pool.end();
    }
  }
}

addLocationColumn();

