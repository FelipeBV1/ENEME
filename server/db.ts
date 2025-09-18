import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

// Lazy initialization to handle missing DATABASE_URL gracefully
let pool: Pool | null = null;
let db: ReturnType<typeof drizzle> | null = null;

function initializeDatabase() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL environment variable is not set or empty');
    console.error('Available DB env vars:', {
      DATABASE_URL: process.env.DATABASE_URL || 'undefined',
      PGPORT: process.env.PGPORT || 'undefined', 
      PGDATABASE: process.env.PGDATABASE || 'undefined'
    });
    throw new Error(
      "DATABASE_URL must be set. Did you forget to provision a database?"
    );
  }

  if (!pool) {
    console.log('Initializing database connection...');
    pool = new Pool({ 
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false
      }
    });
    db = drizzle({ client: pool, schema });
    console.log('Database connection initialized successfully');
  }
  
  return { pool, db };
}

// Export functions that initialize the database on demand
export function getPool(): Pool {
  const { pool } = initializeDatabase();
  return pool!;
}

export function getDb() {
  const { db } = initializeDatabase();
  return db!;
}