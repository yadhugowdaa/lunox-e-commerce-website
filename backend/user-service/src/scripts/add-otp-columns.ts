
import { query } from '../db/init';

async function migrate() {
    try {
        console.log('Starting migration: Add OTP columns to users table...');

        await query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS otp_code VARCHAR(6),
      ADD COLUMN IF NOT EXISTS otp_expires_at TIMESTAMP;
    `);

        console.log('Migration successful: OTP columns added.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
