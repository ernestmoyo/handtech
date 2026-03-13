import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as calendarController from '../controllers/calendar.controller.js';

const router = Router();

router.get('/entries', authenticate, calendarController.getEntries);
router.post('/entries', authenticate, calendarController.createEntry);
router.put('/entries/:id', authenticate, calendarController.updateEntry);
router.delete('/entries/:id', authenticate, calendarController.deleteEntry);
router.get('/availability', authenticate, calendarController.getAvailability);

export default router;
