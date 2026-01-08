import { Router } from 'express'
import {
    getSections,
    getAllSections,
    getSection,
    createSection,
    updateSection,
    deleteSection,
    reorderSections
} from '../controllers/homepage-sections.controller'
import { authenticate, requireAdmin } from '../middleware/auth.middleware'

const router = Router()

// Public routes
router.get('/public/sections', getSections)

// Admin routes
router.get('/admin/sections', authenticate, requireAdmin, getAllSections)
router.get('/admin/sections/:id', authenticate, requireAdmin, getSection)
router.post('/admin/sections', authenticate, requireAdmin, createSection)
router.put('/admin/sections/:id', authenticate, requireAdmin, updateSection)
router.delete('/admin/sections/:id', authenticate, requireAdmin, deleteSection)
router.post('/admin/sections/reorder', authenticate, requireAdmin, reorderSections)

export default router
