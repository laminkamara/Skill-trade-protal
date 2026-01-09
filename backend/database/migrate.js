const { query } = require('../config/database');
require('dotenv').config();

async function migrate() {
  console.log('🔄 Starting database migration...\n');

  try {
    // Check if columns exist and add them if they don't
    const columnsToAdd = [
      { name: 'location', type: 'TEXT' },
      { name: 'portfolio_link', type: 'TEXT' },
      { name: 'profile_complete', type: 'BOOLEAN DEFAULT FALSE' }
    ];

    for (const column of columnsToAdd) {
      try {
        // Check if column exists
        const checkResult = await query(
          `SELECT column_name FROM information_schema.columns 
           WHERE table_name = ? AND column_name = ?`,
          ['users', column.name]
        );

        if (checkResult && checkResult.length > 0) {
          console.log(`✅ Column '${column.name}' already exists`);
        } else {
          // Add column
          await query(
            `ALTER TABLE users ADD COLUMN ${column.name} ${column.type}`,
            []
          );
          console.log(`✅ Added column '${column.name}'`);
        }
      } catch (error) {
        if (error.message.includes('already exists') || error.message.includes('duplicate')) {
          console.log(`✅ Column '${column.name}' already exists`);
        } else {
          console.error(`❌ Error adding column '${column.name}':`, error.message);
        }
      }
    }

    // Create index for location if it doesn't exist
    try {
      await query(
        `CREATE INDEX IF NOT EXISTS idx_users_location ON users(location) WHERE location IS NOT NULL`,
        []
      );
      console.log('✅ Location index created/verified');
    } catch (error) {
      console.warn('⚠️  Could not create location index:', error.message);
    }

    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();

