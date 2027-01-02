
import {
    describe,
    test,
    expect,
    jest,
    afterEach
} from '@jest/globals';

const originalEnv = {
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    PORT: process.env.PORT,
    NODE_ENV: process.env.NODE_ENV,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN
};

const loadConfig = async (overrides = {}) => {
    jest.resetModules();

    process.env.DATABASE_URL = 'postgresql://localhost:5432/test_db';
    process.env.JWT_SECRET = 'a'.repeat(32);
    process.env.PORT = '3000';
    process.env.NODE_ENV = 'development';
    process.env.JWT_EXPIRES_IN = '15m';

    Object.assign(process.env, overrides);

    return import('../../src/config/env.js');
};

afterEach(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
        if (value === undefined) {
            delete process.env[key];
        } else {
            process.env[key] = value;
        }
    }

    jest.resetModules();
});

describe('Environment Configuration', () => {
    test('should throw when DATABASE_URL is missing', async () => {
        await expect(
            loadConfig({ DATABASE_URL: '' })
        ).rejects.toThrow('DATABASE_URL is missing');
    });

    test('should throw when JWT_SECRET is missing', async () => {
        await expect(
            loadConfig({ JWT_SECRET: '' })
        ).rejects.toThrow(
            'JWT_SECRET must be a strong secret'
        );
    });

    test('should throw when JWT_SECRET is shorter than 32 characters', async () => {
        await expect(
            loadConfig({ JWT_SECRET: 'short-secret' })
        ).rejects.toThrow(
            'JWT_SECRET must be a strong secret'
        );
    });

    test('should throw when PORT is invalid', async () => {
        await expect(
            loadConfig({ PORT: '70000' })
        ).rejects.toThrow('Invalid PORT');
    });

    test('should load valid environment configuration', async () => {
        const { env } = await loadConfig();

        expect(env.port).toBe(3000);
        expect(env.nodeEnv).toBe('development');
        expect(env.databaseUrl).toBe(
            'postgresql://localhost:5432/test_db'
        );
        expect(env.jwtSecret).toBe('a'.repeat(32));
        expect(env.jwtExpiresIn).toBe('15m');
    });

    test('should use default values when optional variables are empty', async () => {
        const { env } = await loadConfig({
            PORT: '',
            NODE_ENV: '',
            JWT_EXPIRES_IN: ''
        });

        expect(env.port).toBe(3000);
        expect(env.nodeEnv).toBe('development');
        expect(env.jwtExpiresIn).toBe('15m');
    });
});
