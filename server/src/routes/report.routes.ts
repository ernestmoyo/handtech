import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as reportController from '../controllers/report.controller.js';

const router = Router();

router.get('/revenue', authenticate, reportController.getRevenue);
router.get('/jobs-summary', authenticate, reportController.getJobsSummary);
router.get('/lead-sources', authenticate, reportController.getLeadSources);
router.get('/technician-performance', authenticate, reportController.getTechnicianPerformance);
router.get('/compliance', authenticate, reportController.getComplianceReport);

export default router;
