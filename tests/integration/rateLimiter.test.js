
import express from 'express';
import request from 'supertest';

import { createAuthLimiter } from '../../src/middleware/rateLimiter.js';

describe('Authentication Rate Limiter', () => {
    const createTestApp = (limiter) => {
        const app = express();

        app.post('/login', limiter, (req, res) => {
            res.status(200).json({
                message: 'Login route reached'
            });
        });

        return app;
    };

    test('should reject requests after the configured limit', async () => {
        const app = createTestApp(
            createAuthLimiter({
                limit: 2,
                windowMs: 60 * 1000
            })
        );

        const firstRequest = await request(app).post('/login');
        const secondRequest = await request(app).post('/login');
        const thirdRequest = await request(app).post('/login');

        expect(firstRequest.status).toBe(200);
        expect(secondRequest.status).toBe(200);
        expect(thirdRequest.status).toBe(429);

        expect(thirdRequest.body.message).toBe(
            'Too many authentication attempts. Please try again later.'
        );
    });

    test('should use default limiter configuration', async () => {
        const app = createTestApp(createAuthLimiter());

        const responses = [];

        for (let i = 0; i < 6; i++) {
            responses.push(
                await request(app).post('/login')
            );
        }

        expect(responses.slice(0, 5).every(
            response => response.status === 200
        )).toBe(true);

        expect(responses[5].status).toBe(429);
    });

    test('should use default options when called without arguments', async () => {
        const app = createTestApp(createAuthLimiter());

        const response = await request(app).post('/login');

        expect(response.status).toBe(200);
    });
});
