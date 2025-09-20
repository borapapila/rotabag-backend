import express from 'express';
import {
    getCategories,
    getMainCategories,
    getSubCategories,
    addCategory,
    updateCategory,
    deleteCategory
} from '../controllers/categoryController.js';
import adminAuth from '../middleware/adminAuth.js';

const categoryRouter = express.Router();

// Genel route'lar (frontend için)
categoryRouter.get('/', getCategories);
categoryRouter.get('/main', getMainCategories);
categoryRouter.get('/sub', getSubCategories);

// Admin route'ları
categoryRouter.post('/add', adminAuth, addCategory);
categoryRouter.put('/:id', adminAuth, updateCategory);
categoryRouter.delete('/:id', adminAuth, deleteCategory);

export default categoryRouter;


