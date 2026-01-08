import express from 'express'
import { calculateCart } from '../controllers/cart.controller'

const router = express.Router()

router.post('/calculate', calculateCart)

export default router
