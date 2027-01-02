import { describe, test, expect } from '@jest/globals';
import AppError from '../../src/utils/AppError.js';

describe('AppError', () => {
  // 1. Does AppError extend the built-in JavaScript Error class?
  test('should extend the built-in Error class', () => {
    const error = new AppError('Something went wrong');

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
  });

  // 2. Does it preserve the supplied error message?
  test('should preserve the supplied error message', () => {
    const message = 'Todo not found';
    const error = new AppError(message);

    expect(error.message).toBe(message);
  });

  // 3. Does it assign status code 500 by default?
  test('should assign status code 500 by default', () => {
    const error = new AppError('Internal server error');

    expect(error.statusCode).toBe(500);
  });

  // 4. Does it accept a custom status code?
  test('should accept a custom status code', () => {
    const error = new AppError('Unauthorized access', 401);

    expect(error.statusCode).toBe(401);
  });

  // 5. Does it set isOperational to true?
  test('should set isOperational to true', () => {
    const error = new AppError('Bad request', 400);

    expect(error.isOperational).toBe(true);
  });
});
