import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as dashboardController from '../controllers/dashboard.controller.js';

const router = Router();

router.get('/stats', authenticate, dashboardController.getStats);
router.get('/jobs-by-service', authenticate, dashboardController.getJobsByService);
router.get('/monthly-revenue', authenticate, dashboardController.getMonthlyRevenue);
router.get('/lead-conversion', authenticate, dashboardController.getLeadConversion);

export default router;
