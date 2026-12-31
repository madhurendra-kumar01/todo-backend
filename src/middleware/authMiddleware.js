import jwt from 'jsonwebtoken';

import AppError from '../utils/AppError.js';
import { env } from '../config/env.js';

const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
        return next(
            new AppError('Authentication required', 401)
        );
    }

    const token = authHeader.slice(7);

    if (!token) {
        return next(
            new AppError('Authentication required', 401)
        );
    }

    try {
        const payload = jwt.verify(
            token,
            env.jwtSecret,
            {
                algorithms: ['HS256'],
                issuer: 'todo-api',
                audience: 'todo-client'
            }
        );

        const userId = Number(payload.sub);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return next(
                new AppError('Invalid token identity', 401)
            );
        }

        req.user = {
            id: userId
        };

        next();
    } catch {
        next(
            new AppError('Invalid or expired token', 401)
        );
    }
};

export default authenticate;