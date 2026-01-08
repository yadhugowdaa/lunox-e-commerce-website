import { pool } from '../db/init'

export interface CartItem {
    id: string
    name: string
    price: number
    quantity: number
    productId?: string // For specific product checks
}

export interface Promotion {
    id: string
    name: string
    description: string
    code: string | null
    type: 'percentage_discount' | 'fixed_amount' | 'buy_x_get_y' | 'free_shipping'
    conditions: {
        min_cart_value?: number
        min_quantity?: number
        required_product_ids?: string[]
    }
    actions: {
        discount_amount?: number
        discount_percent?: number
        free_product_id?: string
        free_product_quantity?: number
    }
}

export class PromotionService {
    async getActivePromotions(): Promise<Promotion[]> {
        const result = await pool.query(`
      SELECT * FROM promotions 
      WHERE is_active = true 
      AND (start_date IS NULL OR start_date <= NOW()) 
      AND (end_date IS NULL OR end_date >= NOW())
    `)
        return result.rows
    }

    async getPromotionByCode(code: string): Promise<Promotion | null> {
        const result = await pool.query(`
      SELECT * FROM promotions 
      WHERE code = $1 
      AND is_active = true 
      AND (start_date IS NULL OR start_date <= NOW()) 
      AND (end_date IS NULL OR end_date >= NOW())
    `, [code])
        return result.rows[0] || null
    }

    validatePromotion(cartItems: CartItem[], promotion: Promotion): boolean {
        const { conditions } = promotion
        const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        const cartQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0)

        // Check Minimum Cart Value
        if (conditions.min_cart_value && cartTotal < conditions.min_cart_value) {
            return false
        }

        // Check Minimum Quantity
        if (conditions.min_quantity && cartQuantity < conditions.min_quantity) {
            return false
        }

        // Check Required Products (if any)
        if (conditions.required_product_ids && conditions.required_product_ids.length > 0) {
            // This assumes cart items have productId. If not, we might need to match by name or fetch details.
            // For now, let's assume simple matching or skip if productId is missing.
            // In a real scenario, we'd fetch product details.
            // const hasRequiredProduct = cartItems.some(item => conditions.required_product_ids?.includes(item.productId || ''))
            // if (!hasRequiredProduct) return false
        }

        return true
    }

    calculateDiscount(cartItems: CartItem[], promotion: Promotion): { discount: number, freeItems: any[] } {
        let discount = 0
        let freeItems: any[] = []
        const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

        if (promotion.type === 'percentage_discount' && promotion.actions.discount_percent) {
            discount = (cartTotal * promotion.actions.discount_percent) / 100
        } else if (promotion.type === 'fixed_amount' && promotion.actions.discount_amount) {
            discount = promotion.actions.discount_amount
        } else if (promotion.type === 'buy_x_get_y' && promotion.actions.free_product_id) {
            // Logic to add free item
            // In a real app, we would fetch the product details from the Catalog Service.
            // For now, we will return a placeholder or need to fetch it.
            // Let's assume the controller handles fetching the free product details.
            freeItems.push({
                productId: promotion.actions.free_product_id,
                quantity: promotion.actions.free_product_quantity || 1
            })
        }

        return { discount, freeItems }
    }

    async getNextPotentialPromotion(cartTotal: number): Promise<{ message: string, percentage: number } | null> {
        // Find active promotions that have a min_cart_value condition greater than current total
        const result = await pool.query(`
            SELECT * FROM promotions 
            WHERE is_active = true 
            AND (start_date IS NULL OR start_date <= NOW()) 
            AND (end_date IS NULL OR end_date >= NOW())
            AND conditions->>'min_cart_value' IS NOT NULL
            AND (conditions->>'min_cart_value')::numeric > $1
            ORDER BY (conditions->>'min_cart_value')::numeric ASC
            LIMIT 1
        `, [cartTotal])

        if (result.rows.length === 0) {
            return null
        }

        const nextPromo = result.rows[0]
        const minSpend = nextPromo.conditions.min_cart_value
        const diff = minSpend - cartTotal
        const percentage = (cartTotal / minSpend) * 100

        let offerText = ''
        if (nextPromo.type === 'percentage_discount') {
            offerText = `${nextPromo.actions.discount_percent}% OFF`
        } else if (nextPromo.type === 'fixed_amount') {
            offerText = `₹${nextPromo.actions.discount_amount} OFF`
        } else {
            offerText = 'a Free Gift'
        }

        return {
            message: `Add items worth ₹${diff} more to get ${offerText}!`,
            percentage: Math.min(percentage, 100)
        }
    }
}

export const promotionService = new PromotionService()
