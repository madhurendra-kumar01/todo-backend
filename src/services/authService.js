import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import * as userRepository from '../repositories/userRepository.js';
import AppError from '../utils/AppError.js';
import { env } from '../config/env.js';

const createAccessToken = (user) => {
    return jwt.sign(
        {},
        env.jwtSecret,
        {
            algorithm: 'HS256',
            subject: String(user.id),
            expiresIn: env.jwtExpiresIn,
            issuer: 'todo-api',
            audience: 'todo-client'
        }
    );
};

export const register = async ({ name, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await userRepository.findByEmail(
        normalizedEmail
    );

    if (existingUser) {
        throw new AppError('Email is already registered', 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await userRepository.createUser({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash
    });

    return {
        id: user.id,
        name: user.name,
        email: user.email
    };
};

export const login = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await userRepository.findByEmail(
        normalizedEmail
    );

    if (!user) {
        throw new AppError('Invalid email or password', 401);
    }

    const passwordMatches = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!passwordMatches) {
        throw new AppError('Invalid email or password', 401);
    }

    const accessToken = createAccessToken(user);

    return {
        accessToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    };
};