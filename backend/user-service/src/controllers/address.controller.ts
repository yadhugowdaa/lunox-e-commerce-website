import { Response } from 'express'
import { query } from '../db/init'

interface AuthRequest extends Request {
  userId?: number
  user?: any
}

// Get all addresses for a user
export const getAddresses = async (req: any, res: Response) => {
  try {
    const userId = req.userId || req.user?.id

    const result = await query(
      'SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
      [userId]
    )

    res.json({ success: true, data: result.rows })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

// Create new address
export const createAddress = async (req: any, res: Response) => {
  try {
    const userId = req.userId || req.user?.id
    const {
      first_name,
      last_name,
      phone,
      address_line1,
      address_line2,
      city,
      state,
      pincode,
      country,
      is_default
    } = req.body

    // If this is set as default, unset other defaults
    if (is_default) {
      await query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1',
        [userId]
      )
    }

    const result = await query(
      `INSERT INTO addresses (
        user_id, first_name, last_name, phone, 
        address_line1, address_line2, city, state, pincode, country, is_default
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [userId, first_name, last_name, phone, address_line1, address_line2, city, state, pincode, country || 'India', is_default || false]
    )

    res.json({ success: true, data: result.rows[0] })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

// Update address
export const updateAddress = async (req: any, res: Response) => {
  try {
    const userId = req.userId || req.user?.id
    const { id } = req.params
    const {
      first_name,
      last_name,
      phone,
      address_line1,
      address_line2,
      city,
      state,
      pincode,
      country,
      is_default
    } = req.body

    // If this is set as default, unset other defaults
    if (is_default) {
      await query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1',
        [userId]
      )
    }

    const result = await query(
      `UPDATE addresses SET 
        first_name = $1, last_name = $2, phone = $3,
        address_line1 = $4, address_line2 = $5, city = $6,
        state = $7, pincode = $8, country = $9, is_default = $10,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $11 AND user_id = $12
      RETURNING *`,
      [first_name, last_name, phone, address_line1, address_line2, city, state, pincode, country, is_default, id, userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Address not found' })
    }

    res.json({ success: true, data: result.rows[0] })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

// Delete address
export const deleteAddress = async (req: any, res: Response) => {
  try {
    const userId = req.userId || req.user?.id
    const { id } = req.params

    const result = await query(
      'DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Address not found' })
    }

    res.json({ success: true, message: 'Address deleted' })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

// Set default address
export const setDefaultAddress = async (req: any, res: Response) => {
  try {
    const userId = req.userId || req.user?.id
    const { id } = req.params

    // Unset all defaults
    await query(
      'UPDATE addresses SET is_default = false WHERE user_id = $1',
      [userId]
    )

    // Set new default
    const result = await query(
      'UPDATE addresses SET is_default = true WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Address not found' })
    }

    res.json({ success: true, data: result.rows[0] })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}
