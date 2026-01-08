import { pool } from '../db/init'

async function insertTestPromotion() {
    try {
        console.log('Inserting test promotion...')

        // 1. Automatic Offer: Spend > 500 get 10% off
        await pool.query(`
      INSERT INTO promotions (name, description, type, conditions, actions, is_active)
      VALUES (
        'Big Spender Discount', 
        'Spend over ₹500 and get 10% off!', 
        'percentage_discount', 
        '{"min_cart_value": 500}', 
        '{"discount_percent": 10}', 
        true
      )
    `)

        // 2. Coupon: SAVE20
        await pool.query(`
      INSERT INTO promotions (name, description, code, type, conditions, actions, is_active)
      VALUES (
        'Flash Sale', 
        'Use code SAVE20 for flat ₹100 off', 
        'SAVE20', 
        'fixed_amount', 
        '{"min_cart_value": 0}', 
        '{"discount_amount": 100}', 
        true
      )
    `)

        console.log('Test promotions inserted successfully!')
    } catch (error) {
        console.error('Error inserting test promotions:', error)
    } finally {
        await pool.end()
    }
}

insertTestPromotion()
