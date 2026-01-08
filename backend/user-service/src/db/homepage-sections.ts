import { pool } from '../db'

export async function initializeHomepageSectionsTable() {
    const client = await pool.connect()
    try {
        await client.query(`
      CREATE TABLE IF NOT EXISTS homepage_sections (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255),
        subtitle VARCHAR(255),
        description TEXT,
        image_url TEXT,
        background_color VARCHAR(50) DEFAULT '#ffffff',
        button_text VARCHAR(100),
        button_link VARCHAR(500),
        layout_type VARCHAR(50) DEFAULT 'full-width',
        position VARCHAR(50) DEFAULT 'before-latest',
        display_order INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

        console.log('Homepage sections table initialized')
    } catch (error) {
        console.error('Error initializing homepage sections table:', error)
        throw error
    } finally {
        client.release()
    }
}
