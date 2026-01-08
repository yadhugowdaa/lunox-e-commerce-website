import { Request, Response } from 'express'
import { query } from '../db/init'

interface AuthRequest extends Request {
    user?: any
}

// Create new order
export const createOrder = async (req: AuthRequest, res: Response) => {
    try {
        const {
            user_id,
            order_number,
            items,
            total_amount,
            shipping_address,
            billing_address,
            payment_method,
            payment_status,
            status
        } = req.body

        // Log incoming data
        console.log('===== CREATE ORDER =====')
        console.log('user_id:', user_id, typeof user_id)
        console.log('order_number:', order_number, typeof order_number)
        console.log('total_amount:', total_amount)

        // Validate
        if (!user_id || !order_number || !items || items.length === 0 || !total_amount) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields'
            })
        }

        // Convert types
        const userIdInt = parseInt(String(user_id), 10)
        let orderNumberStr = String(order_number)
        if (!orderNumberStr.startsWith('ORD-')) {
            orderNumberStr = `ORD-${orderNumberStr}`
        }

        console.log('Converted - userIdInt:', userIdInt, 'orderNumberStr:', orderNumberStr)

        // Insert order
        const orderResult = await query(
            `INSERT INTO orders (
        user_id, order_number, total_amount, 
        shipping_address, billing_address,
        payment_method, payment_status, status,
        created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
      RETURNING *`,
            [
                userIdInt,
                orderNumberStr,
                parseFloat(total_amount),
                JSON.stringify(shipping_address),
                JSON.stringify(billing_address),
                payment_method || 'cod',
                payment_status || 'pending',
                status || 'pending'
            ]
        )

        const order = orderResult.rows[0]

        // Insert order items
        if (items && items.length > 0) {
            for (const item of items) {
                const productIdInt = item.product_id ? parseInt(item.product_id, 10) : null

                await query(
                    `INSERT INTO order_items (
            order_id, product_id, product_name, quantity, price, size, color
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                    [
                        order.id,
                        productIdInt,
                        item.product_name,
                        parseInt(item.quantity, 10) || 1,
                        parseFloat(item.price) || 0,
                        item.size || null,
                        item.color || null
                    ]
                )
            }
        }

        console.log('Order created successfully:', order.id)
        res.json({ success: true, data: order, message: 'Order placed successfully' })
    } catch (error: any) {
        console.error('Error creating order:', error)
        res.status(500).json({ success: false, error: error.message || 'Failed to create order' })
    }
}

// Get all orders for a user
export const getUserOrders = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id || req.query.user_id

        const orders = await query(
            `SELECT o.*, 
        json_agg(
          json_build_object(
            'id', oi.id,
            'product_id', oi.product_id,
            'product_name', oi.product_name,
            'quantity', oi.quantity,
            'price', oi.price,
            'size', oi.size,
            'color', oi.color
          )
        ) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.user_id = $1
      GROUP BY o.id
      ORDER BY o.created_at DESC`,
            [userId]
        )

        res.json({ success: true, data: orders.rows })
    } catch (error: any) {
        console.error('Error fetching orders:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Get single order
export const getOrder = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params

        const orderResult = await query(
            `SELECT o.*, 
        json_agg(
          json_build_object(
            'id', oi.id,
            'product_id', oi.product_id,
            'product_name', oi.product_name,
            'quantity', oi.quantity,
            'price', oi.price,
            'size', oi.size,
            'color', oi.color
          )
        ) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.id = $1
      GROUP BY o.id`,
            [id]
        )

        if (orderResult.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Order not found' })
        }

        res.json({ success: true, data: orderResult.rows[0] })
    } catch (error: any) {
        console.error('Error fetching order:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}
