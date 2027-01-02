
import {
    jest,
    describe,
    test,
    expect,
    beforeEach
} from '@jest/globals';

// UNIT TEST:
// We mock the repository so these tests do not execute real database queries.

// 1. Create mock repository functions.
const mockFindAllByUser = jest.fn();
const mockFindByIdAndUser = jest.fn();
const mockCreateForUser = jest.fn();
const mockUpdateForUser = jest.fn();
const mockDeleteForUser = jest.fn();

// 2. Replace the real repository module with our mock functions.
// This is the native ESM mocking approach supported by Jest.
jest.unstable_mockModule(
    '../../src/repositories/todoRepository.js',
    () => ({
        findAllByUser: mockFindAllByUser,
        findByIdAndUser: mockFindByIdAndUser,
        createForUser: mockCreateForUser,
        updateForUser: mockUpdateForUser,
        deleteForUser: mockDeleteForUser
    })
);

// 3. Import the service AFTER registering the module mock.
const todoService = await import(
    '../../src/services/todoService.js'
);

describe('Todo Service - Unit Tests', () => {

    // Runs before every test.
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // --------------------------------
    // getAllTodos()
    // --------------------------------

    test('should return all todos for a user', async () => {
        const todos = [
            { id: 1, title: 'Learn Jest', userId: 10 },
            { id: 2, title: 'Learn mocking', userId: 10 }
        ];

        mockFindAllByUser.mockResolvedValue(todos);

        const result = await todoService.getAllTodos(10);

        expect(mockFindAllByUser).toHaveBeenCalledTimes(1);
        expect(mockFindAllByUser).toHaveBeenCalledWith(10);
        expect(result).toEqual(todos);
    });

    // --------------------------------
    // getTodoById()
    // --------------------------------

    test('should return a todo when it exists', async () => {
        const todo = {
            id: 5,
            title: 'Learn unit testing',
            userId: 10
        };

        mockFindByIdAndUser.mockResolvedValue(todo);

        const result = await todoService.getTodoById(5, 10);

        expect(mockFindByIdAndUser).toHaveBeenCalledWith(5, 10);
        expect(result).toEqual(todo);
    });

    test('should throw a 404 error when todo does not exist', async () => {
        mockFindByIdAndUser.mockResolvedValue(null);

        await expect(
            todoService.getTodoById(100, 10)
        ).rejects.toMatchObject({
            message: 'Todo not found',
            statusCode: 404
        });

        expect(mockFindByIdAndUser).toHaveBeenCalledWith(100, 10);
    });

    // --------------------------------
    // createTodo()
    // --------------------------------

    test('should trim the title and create a todo', async () => {
        const createdTodo = {
            id: 7,
            title: 'Learn Jest',
            userId: 10
        };

        mockCreateForUser.mockResolvedValue(createdTodo);

        const result = await todoService.createTodo(
            { title: '  Learn Jest  ' },
            10
        );

        expect(mockCreateForUser).toHaveBeenCalledWith({
            title: 'Learn Jest',
            userId: 10
        });

        expect(result).toEqual(createdTodo);
    });

    // --------------------------------
    // updateTodo()
    // --------------------------------

    test('should update a todo with trimmed title and completed status', async () => {
        const updatedTodo = {
            id: 5,
            title: 'Updated title',
            completed: true,
            userId: 10
        };

        mockUpdateForUser.mockResolvedValue(updatedTodo);

        const result = await todoService.updateTodo(
            5,
            {
                title: '  Updated title  ',
                completed: true
            },
            10
        );

        expect(mockUpdateForUser).toHaveBeenCalledWith(
            5,
            10,
            {
                title: 'Updated title',
                completed: true
            }
        );

        expect(result).toEqual(updatedTodo);
    });

    test('should throw a 404 error when updating a missing todo', async () => {
        mockUpdateForUser.mockResolvedValue(null);

        await expect(
            todoService.updateTodo(
                100,
                { completed: true },
                10
            )
        ).rejects.toMatchObject({
            message: 'Todo not found',
            statusCode: 404
        });
    });

    // --------------------------------
    // deleteTodo()
    // --------------------------------

    test('should delete and return a todo', async () => {
        const deletedTodo = {
            id: 5,
            title: 'Old todo',
            userId: 10
        };

        mockDeleteForUser.mockResolvedValue(deletedTodo);

        const result = await todoService.deleteTodo(5, 10);

        expect(mockDeleteForUser).toHaveBeenCalledWith(5, 10);
        expect(result).toEqual(deletedTodo);
    });

    test('should throw a 404 error when deleting a missing todo', async () => {
        mockDeleteForUser.mockResolvedValue(null);

        await expect(
            todoService.deleteTodo(100, 10)
        ).rejects.toMatchObject({
            message: 'Todo not found',
            statusCode: 404
        });
    });

    // --------------------------------
    // Rejected dependency test
    // --------------------------------

    test('should propagate a repository error', async () => {
        const databaseError = new Error('Database unavailable');

        mockFindAllByUser.mockRejectedValue(databaseError);

        await expect(
            todoService.getAllTodos(10)
        ).rejects.toThrow('Database unavailable');
    });
});
