import { pool } from '../db/init';

const resetTable = async () => {
    try {
        console.log('Dropping homepage_sections table...');
        await pool.query('DROP TABLE IF EXISTS homepage_sections');
        console.log('Table dropped successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Error dropping table:', error);
        process.exit(1);
    }
};

resetTable();
