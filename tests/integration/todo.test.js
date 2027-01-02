
import { describe, test, expect } from '@jest/globals';
import request from 'supertest';
import { randomUUID } from 'node:crypto';

import app from '../../src/app.js';

// Create a unique user and obtain an access token.
const createAuthenticatedUser = async () => {

    const email = `todo-${randomUUID()}@example.com`;
    const password = 'password123';

    const registration = await request(app)
        .post('/api/auth/register')
        .send({
            name: 'Todo Test User',
            email,
            password
        });

    if (registration.status !== 201) {
        throw new Error('Test user registration failed');
    }

    const login = await request(app)
        .post('/api/auth/login')
        .send({
            email,
            password
        });

    if (login.status !== 200) {
        throw new Error('Test user login failed');
    }

    return {
        token: login.body.accessToken,
        user: login.body.user
    };
};

// Create a Todo using an authenticated user's token.
const createTodo = async (token, title = 'Learn Jest') => {

    return request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${token}`)
        .send({ title });
};

describe('Todo API', () => {

    // 1. Authentication required
    test('should reject requests without an access token', async () => {

        const response = await request(app)
            .get('/api/todos');

        expect(response.status).toBe(401);
        expect(response.body.message).toBe(
            'Authentication required'
        );
    });

    // 2. Invalid token
    test('should reject an invalid access token', async () => {

        const response = await request(app)
            .get('/api/todos')
            .set('Authorization', 'Bearer invalid-token');

        expect(response.status).toBe(401);
        expect(response.body.message).toBe(
            'Invalid or expired token'
        );
    });

    // 3. Create Todo
    test('should create a Todo successfully', async () => {

        const { token, user } = await createAuthenticatedUser();

        const response = await createTodo(
            token,
            '  Learn integration testing  '
        );

        expect(response.status).toBe(201);

        expect(response.body).toMatchObject({
            id: expect.any(Number),
            title: 'Learn integration testing',
            completed: false,
            userId: user.id
        });

        expect(response.body.createdAt).toEqual(
            expect.any(String)
        );
    });

    // 4. Get all Todos belonging to the user
    test('should return only the authenticated user’s Todos', async () => {

        const firstUser = await createAuthenticatedUser();
        const secondUser = await createAuthenticatedUser();

        await createTodo(firstUser.token, 'First user Todo');
        await createTodo(secondUser.token, 'Second user Todo');

        const response = await request(app)
            .get('/api/todos')
            .set('Authorization', `Bearer ${firstUser.token}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);

        expect(response.body.length).toBe(1);
        expect(response.body[0].title).toBe('First user Todo');
        expect(response.body[0].userId).toBe(firstUser.user.id);
    });

    // 5. Get one Todo
    test('should return a Todo by its ID', async () => {

        const { token } = await createAuthenticatedUser();

        const created = await createTodo(token, 'Find this Todo');

        const response = await request(app)
            .get(`/api/todos/${created.body.id}`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(created.body.id);
        expect(response.body.title).toBe('Find this Todo');
    });

    // 6. Update Todo
    test('should update a Todo successfully', async () => {

        const { token } = await createAuthenticatedUser();

        const created = await createTodo(token, 'Old title');

        const response = await request(app)
            .put(`/api/todos/${created.body.id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Updated title',
                completed: true
            });

        expect(response.status).toBe(200);

        expect(response.body).toMatchObject({
            id: created.body.id,
            title: 'Updated title',
            completed: true
        });
    });

    // 7. Delete Todo
    test('should delete a Todo successfully', async () => {

        const { token } = await createAuthenticatedUser();

        const created = await createTodo(token, 'Todo to delete');

        const response = await request(app)
            .delete(`/api/todos/${created.body.id}`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe(
            'Todo deleted successfully'
        );
        expect(response.body.todo.id).toBe(created.body.id);

        const getResponse = await request(app)
            .get(`/api/todos/${created.body.id}`)
            .set('Authorization', `Bearer ${token}`);

        expect(getResponse.status).toBe(404);
    });

    // 8. Prevent access to another user's Todo
    test('should prevent one user from accessing another user’s Todo', async () => {

        const owner = await createAuthenticatedUser();
        const otherUser = await createAuthenticatedUser();

        const created = await createTodo(
            owner.token,
            'Private Todo'
        );

        const todoId = created.body.id;

        const getResponse = await request(app)
            .get(`/api/todos/${todoId}`)
            .set('Authorization', `Bearer ${otherUser.token}`);

        expect(getResponse.status).toBe(404);

        const updateResponse = await request(app)
            .put(`/api/todos/${todoId}`)
            .set('Authorization', `Bearer ${otherUser.token}`)
            .send({
                title: 'Unauthorized update'
            });

        expect(updateResponse.status).toBe(404);

        const deleteResponse = await request(app)
            .delete(`/api/todos/${todoId}`)
            .set('Authorization', `Bearer ${otherUser.token}`);

        expect(deleteResponse.status).toBe(404);

    });

    // 9. Invalid Todo ID
    test('should reject an invalid Todo ID', async () => {

        const { token } = await createAuthenticatedUser();

        const response = await request(app)
            .get('/api/todos/abc')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Invalid Todo ID');
    });

    // 10. Missing Todo title
    test('should reject Todo creation without a title', async () => {

        const { token } = await createAuthenticatedUser();

        const response = await request(app)
            .post('/api/todos')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Title is required');
    });

    // 11. Invalid update title
    test('should reject an empty Todo title during update', async () => {

        const { token } = await createAuthenticatedUser();

        const created = await createTodo(token);

        const response = await request(app)
            .put(`/api/todos/${created.body.id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: '   '
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            'Title must be a non-empty string'
        );
    });

    // 12. Invalid completed value
    test('should reject a non-boolean completed value', async () => {

        const { token } = await createAuthenticatedUser();

        const created = await createTodo(token);

        const response = await request(app)
            .put(`/api/todos/${created.body.id}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                completed: 'yes'
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            'Completed must be a boolean'
        );
    });

});
