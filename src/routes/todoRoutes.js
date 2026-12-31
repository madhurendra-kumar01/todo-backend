import express from 'express';

import {
    getAllTodos,
    getTodoById,
    createTodo,
    updateTodo,
    deleteTodo
} from '../controllers/todoController.js';

import authenticate from '../middleware/authMiddleware.js';

import {
    validateTodoId,
    validateCreateTodo,
    validateUpdateTodo
} from '../middleware/validateTodo.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getAllTodos);

router.get('/:id', validateTodoId, getTodoById);

router.post('/', validateCreateTodo, createTodo);

router.put(
    '/:id',
    validateTodoId,
    validateUpdateTodo,
    updateTodo
);

router.delete('/:id', validateTodoId, deleteTodo);

export default router;