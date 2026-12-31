import * as todoRepository from '../repositories/todoRepository.js';
import AppError from '../utils/AppError.js';

export const getAllTodos = async (userId) => {
    return todoRepository.findAllByUser(userId);
};

export const getTodoById = async (id, userId) => {
    const todo = await todoRepository.findByIdAndUser(id, userId);

    if (!todo) {
        throw new AppError('Todo not found', 404);
    }

    return todo;
};

export const createTodo = async (data, userId) => {
    return todoRepository.createForUser({
        title: data.title.trim(),
        userId
    });
};

export const updateTodo = async (id, data, userId) => {
    const updates = {};

    if (data.title !== undefined) {
        updates.title = data.title.trim();
    }

    if (data.completed !== undefined) {
        updates.completed = data.completed;
    }

    const updatedTodo = await todoRepository.updateForUser(
        id,
        userId,
        updates
    );

    if (!updatedTodo) {
        throw new AppError('Todo not found', 404);
    }

    return updatedTodo;
};

export const deleteTodo = async (id, userId) => {
    const deletedTodo = await todoRepository.deleteForUser(
        id,
        userId
    );

    if (!deletedTodo) {
        throw new AppError('Todo not found', 404);
    }

    return deletedTodo;
};