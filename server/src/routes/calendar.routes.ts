import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createEntrySchema, updateEntrySchema } from '../validators/calendar.schema.js';
import * as calendarController from '../controllers/calendar.controller.js';

const router = Router();

router.get('/entries', authenticate, calendarController.getEntries);
router.post('/entries', authenticate, validate(createEntrySchema), calendarController.createEntry);
router.put('/entries/:id', authenticate, validate(updateEntrySchema), calendarController.updateEntry);
router.delete('/entries/:id', authenticate, calendarController.deleteEntry);
router.get('/availability', authenticate, calendarController.getAvailability);

export default router;
