import { Request, Response } from 'express'
import { pool, query } from '../db/init'

interface AuthRequest extends Request {
    user?: any
}

// --- Categories ---

export const getCategories = async (req: Request, res: Response) => {
    try {
        const result = await query(
            'SELECT * FROM product_categories WHERE is_active = true ORDER BY name ASC'
        )
        res.json({ success: true, data: result.rows })
    } catch (error) {
        console.error('Error fetching categories:', error)
        res.status(500).json({ success: false, error: 'Failed to fetch categories' })
    }
}

export const createCategory = async (req: AuthRequest, res: Response) => {
    try {
        const { name, description } = req.body
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

        const result = await query(
            'INSERT INTO product_categories (name, slug, description) VALUES ($1, $2, $3) RETURNING *',
            [name, slug, description]
        )
        res.status(201).json({ success: true, data: result.rows[0] })
    } catch (error: any) {
        console.error('Error creating category:', error)
        if (error.code === '23505') {
            return res.status(400).json({ success: false, error: 'Category already exists' })
        }
        res.status(500).json({ success: false, error: 'Failed to create category' })
    }
}

export const deleteCategory = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params
        await query('DELETE FROM product_categories WHERE id = $1', [id])
        res.json({ success: true, message: 'Category deleted successfully' })
    } catch (error) {
        console.error('Error deleting category:', error)
        res.status(500).json({ success: false, error: 'Failed to delete category' })
    }
}

// --- Collections ---

export const getCollections = async (req: Request, res: Response) => {
    try {
        const result = await query(
            'SELECT * FROM product_collections WHERE is_active = true ORDER BY name ASC'
        )
        res.json({ success: true, data: result.rows })
    } catch (error) {
        console.error('Error fetching collections:', error)
        res.status(500).json({ success: false, error: 'Failed to fetch collections' })
    }
}

export const createCollection = async (req: AuthRequest, res: Response) => {
    try {
        const { name, description } = req.body
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

        const result = await query(
            'INSERT INTO product_collections (name, slug, description) VALUES ($1, $2, $3) RETURNING *',
            [name, slug, description]
        )
        res.status(201).json({ success: true, data: result.rows[0] })
    } catch (error: any) {
        console.error('Error creating collection:', error)
        if (error.code === '23505') {
            return res.status(400).json({ success: false, error: 'Collection already exists' })
        }
        res.status(500).json({ success: false, error: 'Failed to create collection' })
    }
}

export const deleteCollection = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params
        await query('DELETE FROM product_collections WHERE id = $1', [id])
        res.json({ success: true, message: 'Collection deleted successfully' })
    } catch (error) {
        console.error('Error deleting collection:', error)
        res.status(500).json({ success: false, error: 'Failed to delete collection' })
    }
}
