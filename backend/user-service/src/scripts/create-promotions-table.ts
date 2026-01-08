import { pool } from '../db/init'

async function createPromotionsTable() {
    try {
        console.log('Creating promotions table...')

        await pool.query(`
      CREATE TABLE IF NOT EXISTS promotions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        code VARCHAR(50) UNIQUE,
        type VARCHAR(50) NOT NULL,
        conditions JSONB NOT NULL DEFAULT '{}',
        actions JSONB NOT NULL DEFAULT '{}',
        start_date TIMESTAMP WITH TIME ZONE,
        end_date TIMESTAMP WITH TIME ZONE,
        is_active BOOLEAN DEFAULT true,
        usage_limit INTEGER,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_promotions_code ON promotions(code);
      CREATE INDEX IF NOT EXISTS idx_promotions_active ON promotions(is_active);
    `)

        console.log('Promotions table created successfully!')
    } catch (error) {
        console.error('Error creating promotions table:', error)
    } finally {
        // Don't close the pool if it's shared/exported, or do close it if this is a standalone script.
        // Since we imported it, closing it might affect other things if the app was running in the same process,
        // but here we are running a standalone script, so we should close it to exit the process.
        await pool.end()
    }
}

createPromotionsTable()
