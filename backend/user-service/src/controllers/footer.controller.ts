import { Request, Response } from 'express'
import { AuthRequest } from '../middleware/admin.middleware'
import { query } from '../db/init'

// Get public footer links
export const getPublicFooter = async (req: Request, res: Response) => {
    try {
        const result = await query(
            `SELECT * FROM footer_links 
       WHERE is_active = true 
       ORDER BY display_order ASC`
        )

        // Group by section
        const links = result.rows
        const grouped = {
            help: links.filter(link => link.section === 'help'),
            company: links.filter(link => link.section === 'company')
        }

        res.json({ success: true, data: grouped })
    } catch (error: any) {
        console.error('Error fetching footer links:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Get admin footer links (all)
export const getAdminFooter = async (req: AuthRequest, res: Response) => {
    try {
        const result = await query(
            `SELECT * FROM footer_links ORDER BY display_order ASC`
        )
        res.json({ success: true, data: result.rows })
    } catch (error: any) {
        console.error('Error fetching admin footer links:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Create footer link
export const createFooterLink = async (req: AuthRequest, res: Response) => {
    try {
        const { section, label, path, display_order, is_active } = req.body

        const result = await query(
            `INSERT INTO footer_links 
       (section, label, path, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
            [section, label, path, display_order || 0, is_active !== undefined ? is_active : true]
        )

        res.json({ success: true, data: result.rows[0] })
    } catch (error: any) {
        console.error('Error creating footer link:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Update footer link
export const updateFooterLink = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params
        const { section, label, path, display_order, is_active } = req.body

        const result = await query(
            `UPDATE footer_links 
       SET section = $1, label = $2, path = $3, display_order = $4, is_active = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
            [section, label, path, display_order, is_active, id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Footer link not found' })
        }

        res.json({ success: true, data: result.rows[0] })
    } catch (error: any) {
        console.error('Error updating footer link:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Delete footer link
export const deleteFooterLink = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params

        const result = await query(
            'DELETE FROM footer_links WHERE id = $1 RETURNING *',
            [id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Footer link not found' })
        }

        res.json({ success: true, message: 'Footer link deleted successfully' })
    } catch (error: any) {
        console.error('Error deleting footer link:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}
