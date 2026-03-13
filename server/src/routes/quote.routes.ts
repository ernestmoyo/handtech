import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createQuoteSchema, updateQuoteSchema, updateQuoteStatusSchema } from '../validators/quote.schema.js';
import * as quoteController from '../controllers/quote.controller.js';

const router = Router();

router.get('/', authenticate, quoteController.getAll);
router.post('/', authenticate, validate(createQuoteSchema), quoteController.create);
router.get('/:id', authenticate, quoteController.getById);
router.put('/:id', authenticate, validate(updateQuoteSchema), quoteController.update);
router.delete('/:id', authenticate, quoteController.remove);
router.patch('/:id/status', authenticate, validate(updateQuoteStatusSchema), quoteController.updateStatus);
router.post('/:id/convert', authenticate, quoteController.convertToJob);
router.post('/:id/duplicate', authenticate, quoteController.duplicate);

export default router;
