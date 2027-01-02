
import { describe, test, expect } from '@jest/globals';
import request from 'supertest';

import app from '../../src/app.js';

describe('Application', () => {

    test('GET / should return the welcome message', async () => {

        const response = await request(app).get('/');

        expect(response.status).toBe(200);

        expect(response.text).toBe(
            'Welcome to Todo Backend API'
        );

    });

    test('unknown routes should return 404', async () => {

        const response = await request(app).get('/unknown-route');

        expect(response.status).toBe(404);

    });

});
