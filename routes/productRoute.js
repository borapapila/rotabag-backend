import express from 'express'
import { listProducts, addProduct, removeProduct, singleProduct, updateProduct, testEndpoint, getProductResources } from '../controllers/productController.js'
import upload from '../middleware/multer.js';
import adminAuth from '../middleware/adminAuth.js';
import authUser from '../middleware/auth.js';

const productRouter = express.Router();

productRouter.get('/test', testEndpoint); // Test endpoint
productRouter.post('/add', adminAuth, upload.fields([{ name: 'image1', maxCount: 1 }, { name: 'image2', maxCount: 1 }, { name: 'image3', maxCount: 1 }, { name: 'image4', maxCount: 1 }, { name: 'pdfFile', maxCount: 1 }, { name: 'dxfFile', maxCount: 1 }]), addProduct);
productRouter.post('/update', adminAuth, upload.fields([{ name: 'image1', maxCount: 1 }, { name: 'image2', maxCount: 1 }, { name: 'image3', maxCount: 1 }, { name: 'image4', maxCount: 1 }, { name: 'pdfFile', maxCount: 1 }, { name: 'dxfFile', maxCount: 1 }]), updateProduct);
productRouter.post('/remove', adminAuth, removeProduct);
productRouter.post('/single', singleProduct);
productRouter.get('/list', listProducts)
productRouter.post('/resources', authUser, getProductResources)

export default productRouter