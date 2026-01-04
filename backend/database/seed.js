const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

async function seedDatabase() {
  let pool;

  try {
    // Create connection pool
    pool = new Pool({
      connectionString: process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL_NON_POOLING,
      ssl: {
        rejectUnauthorized: false // Required for Supabase
      }
    });

    console.log('✅ Connected to Supabase database');

    // Read and execute schema
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split by semicolons and execute each statement
    const schemaStatements = schema.split(';').filter(s => s.trim().length > 0);
    
    for (const statement of schemaStatements) {
      if (statement.trim()) {
        try {
          await pool.query(statement);
        } catch (error) {
          // Ignore "already exists" errors
          if (!error.message.includes('already exists') && !error.message.includes('duplicate')) {
            console.warn('Schema warning:', error.message);
          }
        }
      }
    }
    console.log('✅ Schema created');

    // Read and execute seed data
    const seedPath = path.join(__dirname, 'seed.sql');
    const seed = fs.readFileSync(seedPath, 'utf8');
    
    // Split by semicolons and execute each statement
    const seedStatements = seed.split(';').filter(s => s.trim().length > 0);
    
    for (const statement of seedStatements) {
      if (statement.trim()) {
        try {
          await pool.query(statement);
        } catch (error) {
          // Ignore "already exists" errors for inserts
          if (!error.message.includes('already exists') && !error.message.includes('duplicate') && !error.message.includes('violates unique constraint')) {
            console.warn('Seed warning:', error.message);
          }
        }
      }
    }
    console.log('✅ Seed data inserted');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\nTest Credentials:');
    console.log('Customer: jane.doe@example.com / customer123');
    console.log('Worker: alex.t@example.com / worker123');
    console.log('Admin: admin@skilltradeportal.com / admin123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    if (pool) {
      await pool.end();
    }
  }
}

seedDatabase();
