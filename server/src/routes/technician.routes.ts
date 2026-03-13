import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createTechnicianSchema, updateTechnicianSchema } from '../validators/technician.schema.js';
import * as technicianController from '../controllers/technician.controller.js';

const router = Router();

router.get('/', authenticate, technicianController.getAll);
router.post('/', authenticate, authorize('ADMIN', 'MANAGER'), validate(createTechnicianSchema), technicianController.create);
router.get('/:id', authenticate, technicianController.getById);
router.put('/:id', authenticate, authorize('ADMIN', 'MANAGER'), validate(updateTechnicianSchema), technicianController.update);
router.get('/:id/jobs', authenticate, technicianController.getJobs);
router.get('/:id/schedule', authenticate, technicianController.getSchedule);

export default router;
