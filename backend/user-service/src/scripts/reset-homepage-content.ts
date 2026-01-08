import { pool } from '../db/init';

async function resetHomepageContent() {
    try {
        console.log('Dropping homepage_content table...');
        await pool.query('DROP TABLE IF EXISTS homepage_content');

        console.log('Re-initializing database (will recreate table with new schema)...');
        // We import initDatabase dynamically to ensure it uses the latest schema definition
        const { initDatabase } = await import('../db/init');
        await initDatabase();

        console.log('Homepage content table reset successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error resetting homepage content:', error);
        process.exit(1);
    }
}

resetHomepageContent();
