import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createLeadSchema, updateLeadSchema, updateLeadStatusSchema, assignLeadTechnicianSchema } from '../validators/lead.schema.js';
import * as leadController from '../controllers/lead.controller.js';

const router = Router();

router.get('/', authenticate, leadController.getAll);
router.post('/', authenticate, validate(createLeadSchema), leadController.create);
router.get('/pipeline', authenticate, leadController.getPipeline);
router.get('/:id', authenticate, leadController.getById);
router.put('/:id', authenticate, validate(updateLeadSchema), leadController.update);
router.patch('/:id/status', authenticate, validate(updateLeadStatusSchema), leadController.updateStatus);
router.patch('/:id/assign', authenticate, authorize('ADMIN', 'MANAGER'), validate(assignLeadTechnicianSchema), leadController.assignTechnician);

export default router;
