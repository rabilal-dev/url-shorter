import express from 'express';
import clickController from '../controller/click.controller.js';
import { authenticate } from '../middleware/auth.js';



const router = express.Router();

router.get('/link/:linkId', authenticate, clickController.getClicksByLinkId);
router.get('/all', authenticate, clickController.getAllClicks);
router.get('/query', authenticate, clickController.queryClicks);

export default router;