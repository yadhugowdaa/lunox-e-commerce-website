import { Request, Response } from 'express'
import { AuthRequest } from '../middleware/admin.middleware'
import { query } from '../db/init'

// Get public navigation menu
export const getPublicMenu = async (req: Request, res: Response) => {
    try {
        const result = await query(
            `SELECT * FROM navigation_menus 
       WHERE is_active = true 
       ORDER BY display_order ASC`
        )

        const items = result.rows

        // Recursive function to build tree
        const buildTree = (parentId: number | null): any[] => {
            return items
                .filter(item => item.parent_id === parentId)
                .map(item => ({
                    ...item,
                    children: buildTree(item.id)
                }))
        }

        const menuTree = buildTree(null)

        res.json({ success: true, data: menuTree })
    } catch (error: any) {
        console.error('Error fetching navigation menu:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Get admin navigation menu (all items)
export const getAdminMenu = async (req: AuthRequest, res: Response) => {
    try {
        const result = await query(
            `SELECT * FROM navigation_menus ORDER BY display_order ASC`
        )
        res.json({ success: true, data: result.rows })
    } catch (error: any) {
        console.error('Error fetching admin navigation menu:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Create menu item
export const createMenuItem = async (req: AuthRequest, res: Response) => {
    try {
        const { label, path, type, parent_id, display_order, is_active } = req.body

        const result = await query(
            `INSERT INTO navigation_menus 
       (label, path, type, parent_id, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
            [label, path, type || 'link', parent_id || null, display_order || 0, is_active !== undefined ? is_active : true]
        )

        res.json({ success: true, data: result.rows[0] })
    } catch (error: any) {
        console.error('Error creating menu item:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Update menu item
export const updateMenuItem = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params
        const { label, path, type, parent_id, display_order, is_active } = req.body

        const result = await query(
            `UPDATE navigation_menus 
       SET label = $1, path = $2, type = $3, parent_id = $4, display_order = $5, is_active = $6, updated_at = NOW()
       WHERE id = $7
       RETURNING *`,
            [label, path, type, parent_id || null, display_order, is_active, id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Menu item not found' })
        }

        res.json({ success: true, data: result.rows[0] })
    } catch (error: any) {
        console.error('Error updating menu item:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Delete menu item
export const deleteMenuItem = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params

        const result = await query(
            'DELETE FROM navigation_menus WHERE id = $1 RETURNING *',
            [id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Menu item not found' })
        }

        res.json({ success: true, message: 'Menu item deleted successfully' })
    } catch (error: any) {
        console.error('Error deleting menu item:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}
