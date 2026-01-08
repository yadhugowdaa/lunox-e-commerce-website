import { Request, Response } from 'express'
import { AuthRequest } from '../middleware/admin.middleware'
import { query } from '../db/init'

// Get public homepage content (active only)
export const getPublicHomepage = async (req: Request, res: Response) => {
    try {
        const result = await query(
            'SELECT * FROM homepage_content WHERE is_active = true ORDER BY display_order',
            []
        )
        res.json({ success: true, data: result.rows[0] }) // Return single object for hero
    } catch (error: any) {
        console.error('Error fetching homepage content:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Get all homepage content (admin)
export const getAdminHomepage = async (req: AuthRequest, res: Response) => {
    try {
        const result = await query(
            'SELECT * FROM homepage_content ORDER BY display_order',
            []
        )
        res.json({ success: true, data: result.rows[0] })
    } catch (error: any) {
        console.error('Error fetching homepage content:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Get specific section
export const getSection = async (req: Request, res: Response) => {
    try {
        const { section } = req.params
        const result = await query(
            'SELECT * FROM homepage_content WHERE section = $1',
            [section]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Section not found' })
        }

        res.json({ success: true, data: result.rows[0] })
    } catch (error: any) {
        console.error('Error fetching section:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Update section (admin) - UPSERT logic
export const updateSection = async (req: AuthRequest, res: Response) => {
    try {
        const { section } = req.params
        const {
            content_type,
            content_url,
            title,
            subtitle,
            description,
            button_text,
            button_link,
            display_order,
            is_active,
            text_color,
            background_color,
            font_family,
            custom_font_url,
            animation_type,
            text_lines
        } = req.body

        // Upsert: Insert or Update on conflict
        const result = await query(
            `INSERT INTO homepage_content 
       (section, content_type, content_url, title, subtitle, description, 
        button_text, button_link, display_order, is_active, text_color, background_color, font_family, custom_font_url, animation_type, text_lines)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
       ON CONFLICT (section) 
       DO UPDATE SET
         content_type = EXCLUDED.content_type,
         content_url = EXCLUDED.content_url,
         title = EXCLUDED.title,
         subtitle = EXCLUDED.subtitle,
         description = EXCLUDED.description,
         button_text = EXCLUDED.button_text,
         button_link = EXCLUDED.button_link,
         display_order = EXCLUDED.display_order,
         is_active = EXCLUDED.is_active,
         text_color = EXCLUDED.text_color,
         background_color = EXCLUDED.background_color,
         font_family = EXCLUDED.font_family,
         custom_font_url = EXCLUDED.custom_font_url,
         animation_type = EXCLUDED.animation_type,
         text_lines = EXCLUDED.text_lines,
         updated_at = NOW()
       RETURNING *`,
            [
                section,
                content_type,
                content_url,
                title,
                subtitle,
                description,
                button_text,
                button_link,
                display_order || 0,
                is_active !== undefined ? is_active : true,
                text_color || '#FFFFFF',
                background_color || '#000000',
                font_family || 'Inter',
                custom_font_url,
                animation_type || 'none',
                text_lines || []
            ]
        )

        res.json({ success: true, data: result.rows[0] })
    } catch (error: any) {
        console.error('Error updating section:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Create new section (admin)
export const createSection = async (req: AuthRequest, res: Response) => {
    try {
        const {
            section,
            content_type,
            content_url,
            title,
            subtitle,
            description,
            button_text,
            button_link,
            display_order,
            is_active,
            text_color,
            background_color,
            font_family,
            custom_font_url,
            animation_type,
            text_lines
        } = req.body

        const result = await query(
            `INSERT INTO homepage_content 
       (section, content_type, content_url, title, subtitle, description, 
        button_text, button_link, display_order, is_active, text_color, background_color, font_family, custom_font_url, animation_type, text_lines)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
       RETURNING *`,
            [
                section,
                content_type,
                content_url,
                title,
                subtitle,
                description,
                button_text,
                button_link,
                display_order || 0,
                is_active !== undefined ? is_active : true,
                text_color || '#FFFFFF',
                background_color || '#000000',
                font_family || 'Inter',
                custom_font_url,
                animation_type || 'none',
                text_lines || []
            ]
        )

        res.json({ success: true, data: result.rows[0] })
    } catch (error: any) {
        console.error('Error creating section:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Delete section (admin)
export const deleteSection = async (req: AuthRequest, res: Response) => {
    try {
        const { section } = req.params

        const result = await query(
            'DELETE FROM homepage_content WHERE section = $1 RETURNING *',
            [section]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Section not found' })
        }

        res.json({ success: true, message: 'Section deleted successfully' })
    } catch (error: any) {
        console.error('Error deleting section:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}
