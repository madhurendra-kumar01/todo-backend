
import { describe, test, expect } from '@jest/globals';

import { getAuthRateLimit } from '../../src/middleware/rateLimiter.js';

describe('Authentication Rate Limit Configuration', () => {
    test('should return 1000 requests in test environment', () => {
        expect(getAuthRateLimit('test')).toBe(1000);
    });

    test('should return 5 requests in production environment', () => {
        expect(getAuthRateLimit('production')).toBe(5);
    });

    test('should return 5 requests in development environment', () => {
        expect(getAuthRateLimit('development')).toBe(5);
    });
});
