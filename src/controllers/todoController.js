import * as todoService from '../services/todoService.js';

export const getAllTodos = async (req, res) => {
    const todos = await todoService.getAllTodos(req.user.id);

    res.status(200).json(todos);
};

export const getTodoById = async (req, res) => {
    const todo = await todoService.getTodoById(
        req.todoId,
        req.user.id
    );

    res.status(200).json(todo);
};

export const createTodo = async (req, res) => {
    const todo = await todoService.createTodo(
        req.body,
        req.user.id
    );

    res.status(201).json(todo);
};

export const updateTodo = async (req, res) => {
    const todo = await todoService.updateTodo(
        req.todoId,
        req.body,
        req.user.id
    );

    res.status(200).json(todo);
};

export const deleteTodo = async (req, res) => {
    const todo = await todoService.deleteTodo(
        req.todoId,
        req.user.id
    );

    res.status(200).json({
        message: 'Todo deleted successfully',
        todo
    });
};