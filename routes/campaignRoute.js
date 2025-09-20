import express from 'express';
import { createCampaign, getCampaigns, getActiveCampaigns, getUserActiveCampaigns, updateCampaign, deleteCampaign, validateCoupon, useCoupon, getCampaignDetails } from '../controllers/campaignController.js';
import adminAuth from '../middleware/adminAuth.js';
import authUser from '../middleware/auth.js';

const campaignRouter = express.Router();

// Frontend route'ları (önce spesifik route'lar)
campaignRouter.get('/active', getActiveCampaigns); // Public route for active campaigns
campaignRouter.get('/user-active', authUser, getUserActiveCampaigns); // User-specific campaigns

// Admin route'ları
campaignRouter.post('/create', adminAuth, createCampaign);
campaignRouter.get('/', adminAuth, getCampaigns);
campaignRouter.get('/:id', adminAuth, getCampaignDetails);
campaignRouter.put('/:id', adminAuth, updateCampaign);
campaignRouter.delete('/:id', adminAuth, deleteCampaign);
campaignRouter.post('/validate', authUser, validateCoupon);
campaignRouter.post('/use', authUser, useCoupon);

export default campaignRouter;