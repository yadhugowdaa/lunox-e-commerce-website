import { Request, Response } from 'express'
import { promotionService, CartItem } from '../services/promotion.service'

export const calculateCart = async (req: Request, res: Response) => {
    try {
        const { items, couponCode } = req.body

        if (!items || !Array.isArray(items)) {
            return res.status(400).json({ success: false, error: 'Invalid cart items' })
        }

        // 1. Fetch active promotions (automatic ones)
        const activePromotions = await promotionService.getActivePromotions()

        // 2. Fetch coupon promotion if code provided
        let couponPromotion = null
        if (couponCode) {
            couponPromotion = await promotionService.getPromotionByCode(couponCode)
            if (!couponPromotion) {
                // If code is invalid, we might want to return an error or just ignore it
                // For now, let's return a specific error so frontend can show "Invalid Code"
                return res.status(400).json({ success: false, error: 'Invalid coupon code' })
            }
        }

        let appliedOffers: any[] = []
        let totalDiscount = 0
        let freeItems: any[] = []
        let finalTotal = 0
        const cartTotal = items.reduce((sum: number, item: CartItem) => sum + (item.price * item.quantity), 0)

        // 3. Apply Automatic Promotions
        // Note: We need a strategy for multiple promotions. 
        // For now, let's apply all valid automatic ones that are NOT coupons.
        for (const promo of activePromotions) {
            if (promo.code) continue // Skip coupons in automatic check

            if (promotionService.validatePromotion(items, promo)) {
                const result = promotionService.calculateDiscount(items, promo)
                if (result.discount > 0 || result.freeItems.length > 0) {
                    totalDiscount += result.discount
                    freeItems = [...freeItems, ...result.freeItems]
                    appliedOffers.push({
                        name: promo.name,
                        description: promo.description,
                        discount: result.discount,
                        freeItems: result.freeItems
                    })
                }
            }
        }

        // 4. Apply Coupon Promotion
        if (couponPromotion) {
            if (promotionService.validatePromotion(items, couponPromotion)) {
                const result = promotionService.calculateDiscount(items, couponPromotion)
                totalDiscount += result.discount
                freeItems = [...freeItems, ...result.freeItems]
                appliedOffers.push({
                    name: couponPromotion.name,
                    description: couponPromotion.description,
                    discount: result.discount,
                    freeItems: result.freeItems,
                    isCoupon: true
                })
            } else {
                return res.status(400).json({ success: false, error: 'Coupon requirements not met' })
            }
        }

        // 5. Calculate Next Potential Offer
        const nextOffer = await promotionService.getNextPotentialPromotion(cartTotal)

        finalTotal = Math.max(0, cartTotal - totalDiscount)

        res.json({
            success: true,
            data: {
                subtotal: cartTotal,
                discount: totalDiscount,
                total: finalTotal,
                appliedOffers,
                freeItems,
                nextOffer // Add this field
            }
        })

    } catch (error) {
        console.error('Calculate Cart Error:', error)
        res.status(500).json({ success: false, error: 'Failed to calculate cart' })
    }
}
