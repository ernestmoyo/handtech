import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createJobSchema, updateJobSchema, updateJobStatusSchema, updateJobComplianceSchema } from '../validators/job.schema.js';
import * as jobController from '../controllers/job.controller.js';

const router = Router();

router.get('/', authenticate, jobController.getAll);
router.post('/', authenticate, validate(createJobSchema), jobController.create);
router.get('/:id', authenticate, jobController.getById);
router.put('/:id', authenticate, validate(updateJobSchema), jobController.update);
router.patch('/:id/status', authenticate, validate(updateJobStatusSchema), jobController.updateStatus);
router.patch('/:id/compliance', authenticate, validate(updateJobComplianceSchema), jobController.updateCompliance);
router.patch('/:id/assign', authenticate, jobController.assignTechnician);

export default router;
