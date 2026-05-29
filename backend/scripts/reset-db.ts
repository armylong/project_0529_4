import { Pool } from 'pg';
import { config } from '../src/types/config';

async function resetDatabase() {
  const pool = new Pool({
    host: config.database.host,
    port: config.database.port,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database,
  });

  try {
    console.log('Resetting database...');
    
    await pool.query('DROP TABLE IF EXISTS asset_publish_status CASCADE');
    await pool.query('DROP TABLE IF EXISTS publish_records CASCADE');
    await pool.query('DROP TABLE IF EXISTS conflict_merges CASCADE');
    await pool.query('DROP TABLE IF EXISTS confirmation_tasks CASCADE');
    await pool.query('DROP TABLE IF EXISTS meaning_versions CASCADE');
    await pool.query('DROP TABLE IF EXISTS field_assets CASCADE');
    
    console.log('Database reset successfully!');
    console.log('Please run: npm run db:init && npm run db:seed');
  } catch (error) {
    console.error('Failed to reset database:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

resetDatabase();
