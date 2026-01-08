import { Router } from 'express'
import * as paymentController from '../controllers/payment.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()

// All payment routes require authentication
router.post('/create-order', authenticate, paymentController.createPaymentOrder)
router.post('/verify', authenticate, paymentController.verifyPayment)
router.get('/details/:payment_id', authenticate, paymentController.getPaymentDetails)

export default router
