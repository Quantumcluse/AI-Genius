import express from 'express';
import { getFreeModel, postPremiumModel, purgeCache } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';
import { restrictTo } from '../middleware/roleMiddleware.js';

const router = express.Router();

// All routes below are protected
router.use(protect);

router.get('/free-model', restrictTo('Admin', 'Premium_User', 'Free_User'), getFreeModel);
router.post('/premium-model', restrictTo('Admin', 'Premium_User'), postPremiumModel);
router.delete('/purge-cache', restrictTo('Admin'), purgeCache);

export default router;