import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import { config } from '../src/types/config';

async function initDatabase() {
  const pool = new Pool({
    host: config.database.host,
    port: config.database.port,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database,
  });

  try {
    console.log('Initializing database schema...');
    
    const schemaPath = path.join(__dirname, '../database/init/001_schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    
    await pool.query(schemaSql);
    
    console.log('Database schema initialized successfully!');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initDatabase();
