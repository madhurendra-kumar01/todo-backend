
import { describe, test, expect } from '@jest/globals';
import request from 'supertest';
import { randomUUID } from 'node:crypto';

import app from '../../src/app.js';

const createEmail = () => `test-${randomUUID()}@example.com`;

describe('Authentication API', () => {

    // 1. Successful registration
    test('should register a new user successfully', async () => {

        const email = createEmail();

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email,
                password: 'password123'
            });

        expect(response.status).toBe(201);

        expect(response.body.message).toBe(
            'Registration successful'
        );

        expect(response.body.user).toEqual({
            id: expect.any(Number),
            name: 'Test User',
            email
        });

        expect(response.body.user.passwordHash).toBeUndefined();
    });

    // 2. Email and name normalization
    test('should trim the name and normalize the email', async () => {

        const email = createEmail();

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: '  Test User  ',
                email: `  ${email.toUpperCase()}  `,
                password: 'password123'
            });

        expect(response.status).toBe(201);
        expect(response.body.user.name).toBe('Test User');
        expect(response.body.user.email).toBe(email);
    });

    // 3. Duplicate email
    test('should reject registration with an existing email', async () => {

        const email = createEmail();

        await request(app)
            .post('/api/auth/register')
            .send({
                name: 'First User',
                email,
                password: 'password123'
            });

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Second User',
                email,
                password: 'password456'
            });

        expect(response.status).toBe(409);
        expect(response.body.message).toBe(
            'Email is already registered'
        );
    });

    // 4. Missing name
    test('should reject registration without a name', async () => {

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                email: createEmail(),
                password: 'password123'
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Name is required');
    });

    // 5. Invalid email field
    test('should reject registration without an email', async () => {

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                password: 'password123'
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            'Valid email is required'
        );
    });

    // 6. Short password
    test('should reject a password shorter than 8 characters', async () => {

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: createEmail(),
                password: '1234567'
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(
            /at least 8 characters/
        );
    });

    // 7. Password exceeding bcrypt's 72-byte limit
    test('should reject a password exceeding 72 UTF-8 bytes', async () => {

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: createEmail(),
                password: 'a'.repeat(73)
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(
            /72 UTF-8 bytes/
        );
    });

    // 8. Successful login
    test('should log in with correct credentials', async () => {

        const email = createEmail();
        const password = 'password123';

        await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Login User',
                email,
                password
            });

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email,
                password
            });

        expect(response.status).toBe(200);

        expect(response.body.message).toBe('Login successful');

        expect(response.body.accessToken).toEqual(
            expect.any(String)
        );

        expect(response.body.user).toEqual({
            id: expect.any(Number),
            name: 'Login User',
            email
        });

        expect(response.body.user.passwordHash).toBeUndefined();
    });

    // 9. Wrong password
    test('should reject login with an incorrect password', async () => {

        const email = createEmail();

        await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Login User',
                email,
                password: 'password123'
            });

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email,
                password: 'wrongpassword'
            });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe(
            'Invalid email or password'
        );
    });

    // 10. Unknown email
    test('should reject login with an unknown email', async () => {

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: createEmail(),
                password: 'password123'
            });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe(
            'Invalid email or password'
        );
    });

    // 11. Missing login fields
    test('should reject login without an email', async () => {

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                password: 'password123'
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Email is required');
    });

    test('should reject login without a password', async () => {

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: createEmail()
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Password is required');
    });

});
