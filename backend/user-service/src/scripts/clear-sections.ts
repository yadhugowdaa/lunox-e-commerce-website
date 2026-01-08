
import { Pool } from 'pg'
import dotenv from 'dotenv'
import path from 'path'

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const pool = new Pool({
    user: process.env.POSTGRES_USER || 'postgres',
    host: process.env.POSTGRES_HOST || 'localhost',
    database: process.env.POSTGRES_DB || 'lunox_users',
    password: process.env.POSTGRES_PASSWORD || 'postgres_password',
    port: parseInt(process.env.POSTGRES_PORT || '5432'),
})

async function clearSections() {
    try {
        console.log('Connecting to database...')
        await pool.query('DELETE FROM homepage_sections')
        console.log('Successfully deleted all homepage sections.')
    } catch (error) {
        console.error('Error clearing sections:', error)
    } finally {
        await pool.end()
    }
}

clearSections()
