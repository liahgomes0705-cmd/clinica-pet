import { Router } from 'express';
import { login, me, changePassword } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

export const authRouter = Router();

authRouter.post('/login', login);
authRouter.get('/me', authenticate, me);
authRouter.put('/change-password', authenticate, changePassword);
