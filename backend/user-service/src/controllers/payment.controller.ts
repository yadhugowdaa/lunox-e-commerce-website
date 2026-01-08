import Razorpay from 'razorpay'
import crypto from 'crypto'
import { Response } from 'express'

interface AuthRequest extends Request {
    user?: any
}

// Razorpay will be initialized lazily when payment features are used
const razorpayKeyId = process.env.RAZORPAY_KEY_ID
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET
let razorpay: Razorpay | null = null

const getRazorpay = () => {
    if (!razorpay) {
        if (!razorpayKeyId || !razorpayKeySecret) {
            throw new Error('Razorpay keys not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment variables.')
        }
        razorpay = new Razorpay({
            key_id: razorpayKeyId,
            key_secret: razorpayKeySecret
        })
    }
    return razorpay
}


// Create Razorpay payment order
export const createPaymentOrder = async (req: any, res: Response) => {
    try {
        const { amount, currency = 'INR', receipt } = req.body

        const options = {
            amount: Math.round(amount * 100), // Razorpay expects amount in paise
            currency,
            receipt,
            payment_capture: 1 // Auto capture payment
        }

        const order = await getRazorpay().orders.create(options)

        res.json({
            success: true,
            data: order,
            key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key_id'
        })
    } catch (error: any) {
        console.error('Error creating Razorpay order:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Verify Razorpay payment signature
export const verifyPayment = async (req: any, res: Response) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

        const body = razorpay_order_id + "|" + razorpay_payment_id

        const expectedSignature = crypto
            .createHmac('sha256', razorpayKeySecret || '')
            .update(body.toString())
            .digest('hex')

        const isValid = expectedSignature === razorpay_signature

        if (isValid) {
            res.json({
                success: true,
                verified: true,
                payment_id: razorpay_payment_id
            })
        } else {
            res.status(400).json({
                success: false,
                verified: false,
                error: 'Invalid payment signature'
            })
        }
    } catch (error: any) {
        console.error('Error verifying payment:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}

// Get payment details
export const getPaymentDetails = async (req: any, res: Response) => {
    try {
        const { payment_id } = req.params

        const payment = await getRazorpay().payments.fetch(payment_id)

        res.json({ success: true, data: payment })
    } catch (error: any) {
        console.error('Error fetching payment details:', error)
        res.status(500).json({ success: false, error: error.message })
    }
}
