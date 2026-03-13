import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createClientSchema, updateClientSchema, createCommunicationSchema } from '../validators/client.schema.js';
import * as clientController from '../controllers/client.controller.js';

const router = Router();

router.get('/', authenticate, clientController.getAll);
router.post('/', authenticate, validate(createClientSchema), clientController.create);
router.get('/:id', authenticate, clientController.getById);
router.put('/:id', authenticate, authorize('ADMIN', 'MANAGER'), validate(updateClientSchema), clientController.update);
router.delete('/:id', authenticate, authorize('ADMIN', 'MANAGER'), clientController.remove);
router.post('/:id/communications', authenticate, validate(createCommunicationSchema), clientController.addCommunication);
router.get('/:id/communications', authenticate, clientController.getCommunications);

export default router;
