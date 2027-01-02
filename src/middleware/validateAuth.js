import AppError from '../utils/AppError.js';

const isValidEmail = (email) => {
    return (
        email.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );
};

export const validateRegister = (req, res, next) => {
    const { name, email, password } = req.body ?? {};

    if (typeof name !== 'string' || !name.trim()) {
        return next(new AppError('Name is required', 400));
    }

    if (
        typeof email !== 'string' ||
        !isValidEmail(email.trim())
    ) {
        return next(new AppError('Valid email is required', 400));
    }

    if (
        typeof password !== 'string' ||
        password.length < 8 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return next(
            new AppError(
                'Password must be at least 8 characters and no more than 72 UTF-8 bytes',
                400
            )
        );
    }

    next();
};

export const validateLogin = (req, res, next) => {
    const { email, password } = req.body ?? {};

    if (typeof email !== 'string' || !email.trim()) {
        return next(new AppError('Email is required', 400));
    }

    if (!isValidEmail(email.trim())) {
        return next(new AppError('Valid email is required', 400));
    }

    if (typeof password !== 'string' || !password) {
        return next(new AppError('Password is required', 400));
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
        return next(new AppError('Invalid password', 400));
    }

    next();
};