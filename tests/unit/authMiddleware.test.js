
import {
    describe,
    test,
    expect,
    jest,
    beforeEach
} from '@jest/globals';

const mockVerify = jest.fn();

jest.unstable_mockModule('jsonwebtoken', () => ({
    default: {
        verify: mockVerify
    }
}));

const { default: authenticate } = await import(
    '../../src/middleware/authMiddleware.js'
);

describe('Authentication Middleware', () => {
    let req;
    let res;
    let next;

    beforeEach(() => {
        req = {
            headers: {}
        };

        res = {};
        next = jest.fn();

        jest.clearAllMocks();
    });

    test('should reject request when authorization header is missing', () => {
        authenticate(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(next.mock.calls[0][0].statusCode).toBe(401);
        expect(mockVerify).not.toHaveBeenCalled();
    });

    test('should reject authorization header without Bearer prefix', () => {
        req.headers.authorization = 'Basic abc123';

        authenticate(req, res, next);

        expect(next.mock.calls[0][0].statusCode).toBe(401);
        expect(mockVerify).not.toHaveBeenCalled();
    });

    test('should reject an empty Bearer token', () => {
        req.headers.authorization = 'Bearer ';

        authenticate(req, res, next);

        expect(next.mock.calls[0][0].statusCode).toBe(401);
        expect(mockVerify).not.toHaveBeenCalled();
    });

    test('should reject an invalid or expired token', () => {
        req.headers.authorization = 'Bearer invalid-token';

        mockVerify.mockImplementation(() => {
            throw new Error('Invalid token');
        });

        authenticate(req, res, next);

        expect(next.mock.calls[0][0].message).toBe(
            'Invalid or expired token'
        );
        expect(next.mock.calls[0][0].statusCode).toBe(401);
    });

    test('should reject a token with an invalid user ID', () => {
        req.headers.authorization = 'Bearer valid-token';

        mockVerify.mockReturnValue({
            sub: 'invalid'
        });

        authenticate(req, res, next);

        expect(next.mock.calls[0][0].message).toBe(
            'Invalid token identity'
        );
        expect(next.mock.calls[0][0].statusCode).toBe(401);
    });

    test('should authenticate a valid token and attach user ID', () => {
        req.headers.authorization = 'Bearer valid-token';

        mockVerify.mockReturnValue({
            sub: '42'
        });

        authenticate(req, res, next);

        expect(req.user).toEqual({
            id: 42
        });

        expect(next).toHaveBeenCalledWith();
        expect(next).toHaveBeenCalledTimes(1);
    });
});
