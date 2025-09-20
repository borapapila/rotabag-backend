import express from 'express'
import { addBanner, listBanners, getActiveBanners, removeBanner, updateBanner } from '../controllers/bannerController.js'
import upload from '../middleware/multer.js'
import adminAuth from '../middleware/adminAuth.js'

const bannerRouter = express.Router()

bannerRouter.post('/add', adminAuth, upload.single('image'), addBanner)
bannerRouter.get('/list', adminAuth, listBanners)
bannerRouter.get('/active', getActiveBanners) // Frontend için - auth gerektirmez
bannerRouter.post('/remove', adminAuth, removeBanner)
bannerRouter.post('/update', adminAuth, upload.single('image'), updateBanner)

export default bannerRouter
