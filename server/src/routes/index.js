import express from 'express';
import userRouter from './user.routes.js';
import linkRouter from './link.routes.js';
import clickRouter from './click.route.js';
const router = express.Router();


router.use('/user', userRouter);
router.use('/link', linkRouter);
router.use('/click', clickRouter);

export default router;