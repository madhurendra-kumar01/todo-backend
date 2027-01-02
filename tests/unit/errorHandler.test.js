
import {
    describe,
    test,
    expect,
    jest,
    beforeEach,
    afterEach
} from '@jest/globals';

import errorHandler from '../../src/middleware/errorHandler.js';

describe('Error Handler Middleware', () => {
    let req;
    let res;
    let next;

    const originalNodeEnv = process.env.NODE_ENV;

    beforeEach(() => {
        req = {};

        res = {
            headersSent: false,
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };

        next = jest.fn();

        jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        if (originalNodeEnv === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = originalNodeEnv;
        }

        jest.restoreAllMocks();
    });

    test('should pass error to next when headers are already sent', () => {
        const error = new Error('Something went wrong');
        res.headersSent = true;

        errorHandler(error, req, res, next);

        expect(next).toHaveBeenCalledWith(error);
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });

    test('should return the supplied status code', () => {
        const error = new Error('Todo not found');
        error.statusCode = 404;

        errorHandler(error, req, res, next);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Todo not found'
        });
    });

    test('should not log client errors', () => {
        const error = new Error('Invalid input');
        error.statusCode = 400;

        errorHandler(error, req, res, next);

        expect(console.error).not.toHaveBeenCalled();
    });

    test('should log server errors', () => {
        const error = new Error('Database failure');
        error.statusCode = 500;

        errorHandler(error, req, res, next);

        expect(console.error).toHaveBeenCalledWith(error);
    });

    test('should hide internal error message in production', () => {
        process.env.NODE_ENV = 'production';

        const error = new Error('Database password exposed');
        error.statusCode = 500;

        errorHandler(error, req, res, next);

        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Internal server error'
        });
    });

    test('should show original error message in development', () => {
        process.env.NODE_ENV = 'development';

        const error = new Error('Database failure');
        error.statusCode = 500;

        errorHandler(error, req, res, next);

        expect(res.json).toHaveBeenCalledWith({
            success: false,
            message: 'Database failure'
        });
    });

    test('should use status code 500 when statusCode is missing', () => {
        const error = new Error('Unexpected failure');

        errorHandler(error, req, res, next);

        expect(res.status).toHaveBeenCalledWith(500);
    });
});
