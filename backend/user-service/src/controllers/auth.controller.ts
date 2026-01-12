import { Request, Response, NextFunction } from 'express'
import bcrypt from 'bcryptjs'
import jwt, { SignOptions } from 'jsonwebtoken'
import { query } from '../db/init'

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production'
if (!process.env.JWT_SECRET) {
  console.warn('WARNING: JWT_SECRET not set. Using default for development.')
}
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '7d'

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body

    // Check if user already exists
    const existingUser = await query('SELECT * FROM users WHERE email = $1', [email])
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const result = await query(
      `INSERT INTO users (email, password, first_name, last_name, phone) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, email, first_name, last_name, phone, created_at`,
      [email, hashedPassword, firstName, lastName, phone]
    )

    const user = result.rows[0]

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as SignOptions
    )

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          phone: user.phone,
          role: user.role || 'customer',
        },
        token,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body

    // Find user
    const result = await query('SELECT * FROM users WHERE email = $1', [email])
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const user = result.rows[0]

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as SignOptions
    )

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          phone: user.phone,
          role: user.role || 'customer',
        },
        token,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement token blacklisting with Redis
    res.json({ success: true, message: 'Logged out successfully' })
  } catch (error) {
    next(error)
  }
}

export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.body
    if (!token) {
      return res.status(400).json({ error: 'Token required' })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; email: string }
    const newToken = jwt.sign(
      { userId: decoded.userId, email: decoded.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as SignOptions
    )

    res.json({ success: true, data: { token: newToken } })
  } catch (error) {
    next(error)
  }
}

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body

    // Check if user exists
    const result = await query('SELECT * FROM users WHERE email = $1', [email])
    if (result.rows.length === 0) {
      // Don't reveal if user exists or not for security
      return res.json({ success: true, message: 'If an account exists, an OTP has been sent.' })
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Save OTP to DB
    await query(
      'UPDATE users SET otp_code = $1, otp_expires_at = $2 WHERE email = $3',
      [otp, expiresAt, email]
    )

    // In production, integrate with an email service (e.g., SendGrid, AWS SES)
    // await emailService.sendOtp(email, otp)

    // For now, we just simulate success without leaking the OTP
    res.json({
      success: true,
      message: 'OTP sent successfully'
    })
  } catch (error) {
    next(error)
  }
}

export const verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, otp } = req.body

    const result = await query(
      'SELECT * FROM users WHERE email = $1 AND otp_code = $2 AND otp_expires_at > NOW()',
      [email, otp]
    )

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid or expired OTP' })
    }

    res.json({ success: true, message: 'OTP verified successfully' })
  } catch (error) {
    next(error)
  }
}

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, otp, password } = req.body

    // Verify OTP again to be safe
    const userResult = await query(
      'SELECT * FROM users WHERE email = $1 AND otp_code = $2 AND otp_expires_at > NOW()',
      [email, otp]
    )

    if (userResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid or expired OTP' })
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Update password and clear OTP
    await query(
      'UPDATE users SET password = $1, otp_code = NULL, otp_expires_at = NULL WHERE email = $2',
      [hashedPassword, email]
    )

    // Auto-login (Generate Token)
    const user = userResult.rows[0]
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN } as SignOptions
    )

    res.json({
      success: true,
      message: 'Password reset successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          phone: user.phone,
          role: user.role || 'customer',
        },
        token,
      },
    })
  } catch (error) {
    next(error)
  }
}

