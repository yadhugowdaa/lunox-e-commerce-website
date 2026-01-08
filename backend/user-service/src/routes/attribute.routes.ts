import express from 'express'
import { isAdmin } from '../middleware/admin.middleware'
import {
    getCategories,
    createCategory,
    deleteCategory,
    getCollections,
    createCollection,
    deleteCollection
} from '../controllers/attribute.controller'

const router = express.Router()

// Public routes (for fetching in forms)
router.get('/categories', getCategories)
router.get('/collections', getCollections)

// Admin routes (for management)
router.post('/categories', isAdmin, createCategory)
router.delete('/categories/:id', isAdmin, deleteCategory)

router.post('/collections', isAdmin, createCollection)
router.delete('/collections/:id', isAdmin, deleteCollection)

export default router
