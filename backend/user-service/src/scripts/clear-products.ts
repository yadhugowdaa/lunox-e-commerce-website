import { pool } from '../db/init'
import dotenv from 'dotenv'

dotenv.config()

const clearProducts = async () => {
    try {
        console.log('Clearing all products...')
        // Use CASCADE to delete related variants, images, etc.
        // Assuming foreign keys are set up with ON DELETE CASCADE, otherwise we need to delete children first.
        // Based on standard practices, we might need to delete from child tables first if CASCADE isn't set.
        // But TRUNCATE ... CASCADE is powerful.

        await pool.query('TRUNCATE TABLE products RESTART IDENTITY CASCADE')

        console.log('All products cleared successfully!')
        process.exit(0)
    } catch (error) {
        console.error('Error clearing products:', error)
        process.exit(1)
    }
}

clearProducts()
