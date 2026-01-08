import express from 'express'
import {
    getPublicMenu,
    getAdminMenu,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem
} from '../controllers/navigation.controller'
import { isAdmin } from '../middleware/admin.middleware'

const router = express.Router()

// Public routes
router.get('/public/navigation', getPublicMenu)

// Admin routes
router.get('/admin/navigation', isAdmin, getAdminMenu)
router.post('/admin/navigation', isAdmin, createMenuItem)
router.put('/admin/navigation/:id', isAdmin, updateMenuItem)
router.delete('/admin/navigation/:id', isAdmin, deleteMenuItem)

export default router
