import express from 'express';
import { authLimiter } from '../middleware/rateLimiter.js';

import {
    register,
    login
} from '../controllers/authController.js';

import {
    validateRegister,
    validateLogin
} from '../middleware/validateAuth.js';

const router = express.Router();

router.post('/register', authLimiter, validateRegister, register);

router.post('/login', authLimiter, validateLogin, login);

export default router;
