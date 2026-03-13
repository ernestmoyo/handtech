import { Router } from 'express';
import authRoutes from './auth.routes.js';
import clientRoutes from './client.routes.js';
import leadRoutes from './lead.routes.js';
import quoteRoutes from './quote.routes.js';
import jobRoutes from './job.routes.js';
import technicianRoutes from './technician.routes.js';
import calendarRoutes from './calendar.routes.js';
import reminderRoutes from './reminder.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import reportRoutes from './report.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/clients', clientRoutes);
router.use('/leads', leadRoutes);
router.use('/quotes', quoteRoutes);
router.use('/jobs', jobRoutes);
router.use('/technicians', technicianRoutes);
router.use('/calendar', calendarRoutes);
router.use('/reminders', reminderRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/reports', reportRoutes);

export default router;
