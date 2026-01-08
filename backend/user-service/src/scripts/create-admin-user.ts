import { pool } from '../db/init'
import bcrypt from 'bcryptjs'

async function createAdminUser() {
    try {
        const email = 'yadhumrgowda9@gmail.com'
        const password = 'Admin@123'
        const firstName = 'Yadhu'
        const lastName = 'Gowda'
        const phone = '9876543210'

        console.log('Checking for existing user...')
        const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email])

        if (existingUser.rows.length > 0) {
            console.log('User exists. Updating to admin...')
            // Update existing user to admin and reset password
            const hashedPassword = await bcrypt.hash(password, 10)
            await pool.query('UPDATE users SET role = $1, password = $2 WHERE email = $3', ['admin', hashedPassword, email])
            console.log('User updated to admin successfully.')
        } else {
            console.log('User does not exist. Creating new admin user...')
            const hashedPassword = await bcrypt.hash(password, 10)
            await pool.query(
                `INSERT INTO users (email, password, first_name, last_name, phone, role)
         VALUES ($1, $2, $3, $4, $5, $6)`,
                [email, hashedPassword, firstName, lastName, phone, 'admin']
            )
            console.log('Admin user created successfully.')
        }
    } catch (error) {
        console.error('Error creating admin user:', error)
    } finally {
        await pool.end()
    }
}

createAdminUser()
