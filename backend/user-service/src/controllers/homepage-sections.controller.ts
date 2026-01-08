import { Request, Response } from 'express'
import { pool } from '../db/init'

// Get all sections (public)
export const getSections = async (req: Request, res: Response) => {
    try {
        const result = await pool.query(
            'SELECT * FROM homepage_sections WHERE is_active = true ORDER BY position, display_order ASC'
        )

        res.json({
            success: true,
            data: result.rows
        })
    } catch (error) {
        console.error('Error fetching homepage sections:', error)
        res.status(500).json({
            success: false,
            message: 'Failed to fetch homepage sections'
        })
    }
}

// Get all sections (admin - including inactive)
export const getAllSections = async (req: Request, res: Response) => {
    try {
        const result = await pool.query(
            'SELECT * FROM homepage_sections ORDER BY position, display_order ASC'
        )

        res.json({
            success: true,
            data: result.rows
        })
    } catch (error) {
        console.error('Error fetching all homepage sections:', error)
        res.status(500).json({
            success: false,
            message: 'Failed to fetch homepage sections'
        })
    }
}

// Get single section
export const getSection = async (req: Request, res: Response) => {
    try {
        const { id } = req.params
        const result = await pool.query(
            'SELECT * FROM homepage_sections WHERE id = $1',
            [id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Section not found'
            })
        }

        res.json({
            success: true,
            data: result.rows[0]
        })
    } catch (error) {
        console.error('Error fetching section:', error)
        res.status(500).json({
            success: false,
            message: 'Failed to fetch section'
        })
    }
}

// Create section
export const createSection = async (req: Request, res: Response) => {
    try {
        console.log('=== CREATE SECTION REQUEST ===')
        console.log('Request body:', JSON.stringify(req.body, null, 2))
        console.log('User:', (req as any).user)

        const {
            title,
            subtitle,
            description,
            media_url,
            media_type,
            background_color,
            button_text,
            button_link,
            layout_type,
            position,
            display_order,
            is_active
        } = req.body

        console.log('Inserting into database...')
        const result = await pool.query(
            `INSERT INTO homepage_sections 
       (title, subtitle, description, media_url, media_type, background_color, button_text, button_link, layout_type, position, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
            [title, subtitle, description, media_url, media_type || 'image', background_color || '#ffffff', button_text, button_link, layout_type || 'full-width', position || 'before-latest', display_order || 0, is_active !== false]
        )

        console.log('Section created successfully:', result.rows[0])
        res.status(201).json({
            success: true,
            data: result.rows[0]
        })
    } catch (error: any) {
        console.error('=== ERROR CREATING SECTION ===')
        console.error('Error message:', error.message)
        console.error('Error stack:', error.stack)
        console.error('Error details:', error)
        res.status(500).json({
            success: false,
            message: 'Failed to create section',
            error: error.message
        })
    }
}

// Update section
export const updateSection = async (req: Request, res: Response) => {
    try {
        const { id } = req.params
        const {
            title,
            subtitle,
            description,
            media_url,
            media_type,
            background_color,
            button_text,
            button_link,
            layout_type,
            position,
            display_order,
            is_active,
            text_color,
            font_family
        } = req.body

        const result = await pool.query(
            `UPDATE homepage_sections 
       SET title = $1, subtitle = $2, description = $3, media_url = $4, media_type = $5,
           background_color = $6, button_text = $7, button_link = $8, 
           layout_type = $9, position = $10, display_order = $11, is_active = $12,
           text_color = $13, font_family = $14,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $15
       RETURNING *`,
            [title, subtitle, description, media_url, media_type, background_color, button_text, button_link, layout_type, position, display_order, is_active, text_color, font_family, id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Section not found'
            })
        }

        res.json({
            success: true,
            data: result.rows[0]
        })
    } catch (error) {
        console.error('Error updating section:', error)
        res.status(500).json({
            success: false,
            message: 'Failed to update section'
        })
    }
}

// Delete section
export const deleteSection = async (req: Request, res: Response) => {
    try {
        const { id } = req.params
        const result = await pool.query(
            'DELETE FROM homepage_sections WHERE id = $1 RETURNING *',
            [id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Section not found'
            })
        }

        res.json({
            success: true,
            message: 'Section deleted successfully'
        })
    } catch (error) {
        console.error('Error deleting section:', error)
        res.status(500).json({
            success: false,
            message: 'Failed to delete section'
        })
    }
}

// Reorder sections
export const reorderSections = async (req: Request, res: Response) => {
    try {
        const { sections } = req.body // Array of { id, display_order }

        const client = await pool.connect()
        try {
            await client.query('BEGIN')

            for (const section of sections) {
                await client.query(
                    'UPDATE homepage_sections SET display_order = $1 WHERE id = $2',
                    [section.display_order, section.id]
                )
            }

            await client.query('COMMIT')

            res.json({
                success: true,
                message: 'Sections reordered successfully'
            })
        } catch (error) {
            await client.query('ROLLBACK')
            throw error
        } finally {
            client.release()
        }
    } catch (error) {
        console.error('Error reordering sections:', error)
        res.status(500).json({
            success: false,
            message: 'Failed to reorder sections'
        })
    }
}
