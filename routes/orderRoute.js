import express from 'express'
import { placeOrder, allOrders, userOrders, updateStatus, getUserProductResources } from '../controllers/orderController.js'
import adminAuth from '../middleware/adminAuth.js'
import authUser from '../middleware/auth.js'

const orderRouter = express.Router()

// Admin Features
orderRouter.post('/list', adminAuth, allOrders)
orderRouter.post('/status', adminAuth, updateStatus)

// Payment Features (Only COD)
orderRouter.post('/place', authUser, placeOrder)

// User Feature 
orderRouter.post('/userorders', authUser, userOrders)
orderRouter.post('/userresources', authUser, getUserProductResources) // Yeni endpoint

// removed verify endpoints for online gateways

export default orderRouter