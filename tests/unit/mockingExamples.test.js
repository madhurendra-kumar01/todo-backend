
import {
    jest,
    describe,
    test,
    expect,
    afterEach
} from '@jest/globals';

describe('Jest Mocking Examples', () => {

    // Example 1: jest.fn()
    test('should track mock function calls', () => {
        const myFunction = jest.fn();

        myFunction(10);
        myFunction(20);

        expect(myFunction).toHaveBeenCalledTimes(2);
        expect(myFunction).toHaveBeenCalledWith(10);
        expect(myFunction).toHaveBeenCalledWith(20);
    });

    // Example 2: mockReturnValue()
    test('should return a predefined value', () => {
        const getUser = jest.fn();

        getUser.mockReturnValue({
            id: 1,
            name: 'Alex'
        });

        expect(getUser()).toEqual({
            id: 1,
            name: 'Alex'
        });
    });

    // Example 3: mockResolvedValue()
    test('should return a resolved promise', async () => {
        const getUser = jest.fn();

        getUser.mockResolvedValue({
            id: 1,
            name: 'Alex'
        });

        const result = await getUser();

        expect(result.name).toBe('Alex');
    });

    // Example 4: mockRejectedValue()
    test('should return a rejected promise', async () => {
        const getUser = jest.fn();

        getUser.mockRejectedValue(
            new Error('User not found')
        );

        await expect(getUser()).rejects.toThrow('User not found');
    });

    // Example 5: mockImplementation()
    test('should use a custom mock implementation', () => {
        const add = jest.fn();

        add.mockImplementation((a, b) => a + b);

        expect(add(10, 20)).toBe(30);
    });

    // Example 6: mockReturnValueOnce()
    test('should return different values on successive calls', () => {
        const getNumber = jest.fn();

        getNumber
            .mockReturnValueOnce(10)
            .mockReturnValueOnce(20)
            .mockReturnValue(30);

        expect(getNumber()).toBe(10);
        expect(getNumber()).toBe(20);
        expect(getNumber()).toBe(30);
        expect(getNumber()).toBe(30);
    });

    // Example 7: jest.spyOn()
    test('should spy on an existing object method', () => {
        const calculator = {
            add(a, b) {
                return a + b;
            }
        };

        const spy = jest.spyOn(calculator, 'add');

        const result = calculator.add(10, 20);

        expect(result).toBe(30);
        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(10, 20);
    });

    // Restore spies after each test.
    afterEach(() => {
        jest.restoreAllMocks();
    });
});
