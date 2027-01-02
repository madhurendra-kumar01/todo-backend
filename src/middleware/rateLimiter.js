
import { rateLimit } from 'express-rate-limit';

export const getAuthRateLimit = (nodeEnv) => {
    return nodeEnv === 'test' ? 1000 : 5;
};

export const createAuthLimiter = ({
    limit = 5,
    windowMs = 15 * 60 * 1000
} = {}) => {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        message: {
            success: false,
            message: 'Too many authentication attempts. Please try again later.'
        }
    });
};

export const authLimiter = createAuthLimiter({
    limit: getAuthRateLimit(process.env.NODE_ENV)
});
