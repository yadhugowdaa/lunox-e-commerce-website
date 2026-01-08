import { Router } from 'express'
import * as orderController from '../controllers/order.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()

// Public routes (require authentication but not admin)
router.post('/orders', authenticate, orderController.createOrder)
router.get('/orders', authenticate, orderController.getUserOrders)
router.get('/orders/:id', authenticate, orderController.getOrder)

export default router
