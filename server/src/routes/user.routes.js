import express from 'express';
import userController from '../controller/user.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { UserLoginSchema, UserSchema, UserUpdateSchema } from '../schema/user.schema.js';

const router = express.Router();

router.post('/register', validateRequest(UserSchema), userController.createUser);
router.post('/login', validateRequest(UserLoginSchema), userController.loginUser);
router.get('/profile', authenticate, userController.getUser);
router.put('/profile', authenticate, validateRequest(UserUpdateSchema), userController.updateUser);
router.delete('/profile', authenticate, userController.deleteUser);

export default router;