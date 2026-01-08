import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import addressRoutes from './routes/address.routes'
import adminRoutes from './routes/admin.routes'
import publicRoutes from './routes/public.routes'
import orderRoutes from './routes/order.routes'
import paymentRoutes from './routes/payment.routes'
import homepageRoutes from './routes/homepage.routes'
import navigationRoutes from './routes/navigation.routes'
import footerRoutes from './routes/footer.routes'
import attributeRoutes from './routes/attribute.routes'
import homepageSectionsRoutes from './routes/homepage-sections.routes'
import cartRoutes from './routes/cart.routes'
import { errorHandler } from './middleware/error.middleware'
import { initDatabase } from './db/init'
import { createAdminUser } from './controllers/admin.setup.controller'

dotenv.config()

const app = express()
const PORT = process.env.USER_SERVICE_PORT || 4000

// Middleware
app.use(helmet())
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
}))
app.use(morgan('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'user-service' })
})

// Admin setup endpoint (one-time use) - Disable after creating your admin account
app.post('/api/setup-admin', createAdminUser)

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/addresses', addressRoutes)
app.use('/api', orderRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/public', publicRoutes)
app.use('/api', homepageRoutes)
app.use('/api', navigationRoutes)
app.use('/api', footerRoutes)
app.use('/api/attributes', attributeRoutes)
app.use('/api', homepageSectionsRoutes)
app.use('/api/cart', cartRoutes)

// Error handler
app.use(errorHandler)

// Initialize database and start server
const startServer = async () => {
  try {
    await initDatabase()
    app.listen(PORT, () => {
      console.log(`User Service running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()
