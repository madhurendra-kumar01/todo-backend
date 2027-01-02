
import {
    describe,
    test,
    expect,
    jest,
    beforeEach
} from '@jest/globals';

const mockFirst = jest.fn();
const mockWhere = jest.fn();
const mockCreate = jest.fn();

jest.unstable_mockModule('../../src/prisma/db.ts', () => ({
    db: {
        orm: {
            public: {
                User: {
                    where: mockWhere,
                    create: mockCreate
                }
            }
        }
    }
}));

const userRepository = await import(
    '../../src/repositories/userRepository.js'
);

describe('User Repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockWhere.mockReturnValue({
            first: mockFirst
        });
    });

    test('should find user by email', async () => {
        const user = {
            id: 1,
            name: 'Test User',
            email: 'test@example.com'
        };

        mockFirst.mockResolvedValue(user);

        const result = await userRepository.findByEmail(
            'test@example.com'
        );

        expect(mockWhere).toHaveBeenCalledWith({
            email: 'test@example.com'
        });

        expect(result).toEqual(user);
    });

    test('should create a user', async () => {
        const data = {
            name: 'Test User',
            email: 'test@example.com',
            passwordHash: 'hashed-password'
        };

        const createdUser = {
            id: 1,
            ...data
        };

        mockCreate.mockResolvedValue(createdUser);

        const result = await userRepository.createUser(data);

        expect(mockCreate).toHaveBeenCalledWith(data);
        expect(result).toEqual(createdUser);
    });

    test('should find user by ID', async () => {
        const user = {
            id: 10,
            name: 'Test User',
            email: 'test@example.com'
        };

        mockFirst.mockResolvedValue(user);

        const result = await userRepository.findById(10);

        expect(mockWhere).toHaveBeenCalledWith({
            id: 10
        });

        expect(result).toEqual(user);
    });
});
