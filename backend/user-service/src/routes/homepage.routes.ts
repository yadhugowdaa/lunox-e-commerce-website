import { Router } from 'express'
import { isAdmin } from '../middleware/admin.middleware'
import {
    getPublicHomepage,
    getAdminHomepage,
    getSection,
    updateSection,
    createSection,
    deleteSection
} from '../controllers/homepage.controller'

const router = Router()

// Public routes
router.get('/public/homepage', getPublicHomepage)
router.get('/public/homepage/:section', getSection)

// Admin routes
router.get('/admin/homepage', isAdmin, getAdminHomepage)
router.put('/admin/homepage/:section', isAdmin, updateSection)
router.post('/admin/homepage', isAdmin, createSection)
router.delete('/admin/homepage/:section', isAdmin, deleteSection)

export default router
