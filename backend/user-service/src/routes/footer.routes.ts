import express from 'express'
import {
    getPublicFooter,
    getAdminFooter,
    createFooterLink,
    updateFooterLink,
    deleteFooterLink
} from '../controllers/footer.controller'
import { isAdmin } from '../middleware/admin.middleware'

const router = express.Router()

// Public routes
router.get('/public/footer', getPublicFooter)

// Admin routes
router.get('/admin/footer', isAdmin, getAdminFooter)
router.post('/admin/footer', isAdmin, createFooterLink)
router.put('/admin/footer/:id', isAdmin, updateFooterLink)
router.delete('/admin/footer/:id', isAdmin, deleteFooterLink)

export default router
