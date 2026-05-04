import express from 'express';
import linkController from '../controller/link.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { LinkSchema, LinkUpdateSchema } from '../schema/link.schema.js';

const router = express.Router();

router.post('/', authenticate, validateRequest(LinkSchema), linkController.createLink);
router.get('/', authenticate, linkController.getLinks);
router.put('/:id', authenticate, validateRequest(LinkUpdateSchema), linkController.updateLink);
router.delete('/:id', authenticate, linkController.deleteLink);

export default router;