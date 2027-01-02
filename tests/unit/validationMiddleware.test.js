
import {
    describe,
    test,
    expect,
    jest
} from '@jest/globals';

import {
    validateRegister,
    validateLogin
} from '../../src/middleware/validateAuth.js';

import {
    validateTodoId,
    validateCreateTodo,
    validateUpdateTodo
} from '../../src/middleware/validateTodo.js';

describe('Authentication Validation Middleware', () => {
    describe('validateRegister', () => {
        test('should reject a missing name', () => {
            const next = jest.fn();

            validateRegister({ body: {} }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Name is required',
                    statusCode: 400
                })
            );
        });

        test('should reject an empty email', () => {
            const next = jest.fn();

            validateRegister({
                body: {
                    name: 'Test',
                    email: ' ',
                    password: 'password123'
                }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Valid email is required'
                })
            );
        });

        test('should reject a password shorter than 8 characters', () => {
            const next = jest.fn();

            validateRegister({
                body: {
                    name: 'Test',
                    email: 'test@example.com',
                    password: 'short'
                }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.stringContaining('Password must be')
                })
            );
        });

        test('should reject a password exceeding 72 UTF-8 bytes', () => {
            const next = jest.fn();

            validateRegister({
                body: {
                    name: 'Test',
                    email: 'test@example.com',
                    password: 'a'.repeat(73)
                }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    statusCode: 400
                })
            );
        });

        test('should accept valid registration data', () => {
            const next = jest.fn();

            validateRegister({
                body: {
                    name: 'Test User',
                    email: 'test@example.com',
                    password: 'password123'
                }
            }, {}, next);

            expect(next).toHaveBeenCalledWith();
        });

        test('should reject a missing request body', () => {
            const next = jest.fn();

            validateRegister({}, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    statusCode: 400
                })
            );
        });
    });

    describe('validateLogin', () => {

        test('should reject a missing email', () => {
            const next = jest.fn();

            validateLogin({
                body: { password: 'password123' }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Email is required'
                })
            );
        });

        test('should reject a missing password', () => {
            const next = jest.fn();

            validateLogin({
                body: { email: 'test@example.com' }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Password is required'
                })
            );
        });

        test('should accept valid login data', () => {
            const next = jest.fn();

            validateLogin({
                body: {
                    email: 'test@example.com',
                    password: 'password123'
                }
            }, {}, next);

            expect(next).toHaveBeenCalledWith();
        });

        test('should handle a missing request body', () => {
            const next = jest.fn();

            validateLogin({}, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Email is required',
                    statusCode: 400
                })
            );
        });

        test('should reject an invalid email format', () => {
            const next = jest.fn();

            validateLogin({
                body: {
                    email: 'invalid-email',
                    password: 'password123'
                }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Valid email is required'
                })
            );
        });

        test('should reject a password exceeding 72 UTF-8 bytes', () => {
            const next = jest.fn();

            validateLogin({
                body: {
                    email: 'test@example.com',
                    password: 'a'.repeat(73)
                }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Invalid password'
                })
            );
        });
    });
});

describe('Todo Validation Middleware', () => {
    describe('validateTodoId', () => {
        test('should reject an invalid ID', () => {
            const next = jest.fn();

            validateTodoId({
                params: { id: 'abc' }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Invalid Todo ID'
                })
            );
        });

        test('should reject a zero ID', () => {
            const next = jest.fn();

            validateTodoId({
                params: { id: '0' }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    statusCode: 400
                })
            );
        });

        test('should reject an ID larger than the maximum safe integer', () => {
            const next = jest.fn();

            validateTodoId({
                params: { id: '9007199254740992' }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Invalid Todo ID',
                    statusCode: 400
                })
            );
        });

        test('should accept a valid ID and attach it to request', () => {
            const next = jest.fn();
            const req = {
                params: { id: '10' }
            };

            validateTodoId(req, {}, next);

            expect(req.todoId).toBe(10);
            expect(next).toHaveBeenCalledWith();
        });
    });

    describe('validateCreateTodo', () => {
        test('should reject an empty title', () => {
            const next = jest.fn();

            validateCreateTodo({
                body: { title: '  ' }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Title is required'
                })
            );
        });

        test('should accept a valid title', () => {
            const next = jest.fn();

            validateCreateTodo({
                body: { title: 'Learn backend' }
            }, {}, next);

            expect(next).toHaveBeenCalledWith();
        });

        test('should reject a missing request body', () => {
            const next = jest.fn();

            validateCreateTodo({}, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    statusCode: 400
                })
            );
        });
    });

    describe('validateUpdateTodo', () => {
        test('should reject an empty title', () => {
            const next = jest.fn();

            validateUpdateTodo({
                body: { title: ' ' }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Title must be a non-empty string'
                })
            );
        });

        test('should reject a non-boolean completed value', () => {
            const next = jest.fn();

            validateUpdateTodo({
                body: { completed: 'true' }
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Completed must be a boolean'
                })
            );
        });

        test('should accept a valid update', () => {
            const next = jest.fn();

            validateUpdateTodo({
                body: {
                    title: 'Updated title',
                    completed: true
                }
            }, {}, next);

            expect(next).toHaveBeenCalledWith();
        });

        test('should accept an empty update object', () => {
            const next = jest.fn();

            validateUpdateTodo({
                body: {}
            }, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'At least one field is required',
                    statusCode: 400
                })
            );
        });

        test('should handle a missing request body', () => {
            const next = jest.fn();

            validateUpdateTodo({}, {}, next);

            expect(next).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'At least one field is required',
                    statusCode: 400
                })
            );
        });
    });
});
