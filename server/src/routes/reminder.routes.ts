import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createReminderSchema } from '../validators/reminder.schema.js';
import * as reminderController from '../controllers/reminder.controller.js';

const router = Router();

router.get('/', authenticate, reminderController.getAll);
router.post('/', authenticate, validate(createReminderSchema), reminderController.create);
router.get('/upcoming', authenticate, reminderController.getUpcoming);
router.patch('/:id/dismiss', authenticate, reminderController.dismiss);
router.delete('/:id', authenticate, reminderController.remove);

export default router;
