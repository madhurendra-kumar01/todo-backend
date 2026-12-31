
import { db } from '../prisma/db.ts';

// Validate Todo ID
const getValidId = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({
            message: 'Invalid Todo ID'
        });
        return null;
    }

    return id;
};

// GET all todos
const getAllTodos = async (_req, res) => {
    const todos = await db.orm.public.Todo.all();

    res.status(200).json(todos);
};

// GET a single todo
const getTodoById = async (req, res) => {
    const id = getValidId(req, res);
    if (id === null) return;

    const todo = await db.orm.public.Todo
        .where({ id })
        .first();

    if (!todo) {
        return res.status(404).json({
            message: 'Todo not found'
        });
    }

    res.status(200).json(todo);
};

// CREATE a todo
const createTodo = async (req, res) => {
    const { title } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
            message: 'Title is required'
        });
    }

    const newTodo = await db.orm.public.Todo.create({
        title: title.trim()
    });

    res.status(201).json(newTodo);
};

// UPDATE a todo
const updateTodo = async (req, res) => {
    const id = getValidId(req, res);
    if (id === null) return;

    const existingTodo = await db.orm.public.Todo
        .where({ id })
        .first();

    if (!existingTodo) {
        return res.status(404).json({
            message: 'Todo not found'
        });
    }

    const { title, completed } = req.body;
    const updates = {};

    if (title !== undefined) {
        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                message: 'Title must be a non-empty string'
            });
        }

        updates.title = title.trim();
    }

    if (completed !== undefined) {
        if (typeof completed !== 'boolean') {
            return res.status(400).json({
                message: 'Completed must be a boolean'
            });
        }

        updates.completed = completed;
    }

    if (Object.keys(updates).length === 0) {
        return res.status(200).json(existingTodo);
    }

    const updatedTodo = await db.orm.public.Todo
        .where({ id })
        .updateFirst(updates);

    if (!updatedTodo) {
        return res.status(404).json({
            message: 'Todo not found'
        });
    }

    res.status(200).json(updatedTodo);
};

// DELETE a todo
const deleteTodo = async (req, res) => {
    const id = getValidId(req, res);
    if (id === null) return;

    const deletedTodo = await db.orm.public.Todo
        .where({ id })
        .deleteFirst();

    if (!deletedTodo) {
        return res.status(404).json({
            message: 'Todo not found'
        });
    }

    res.status(200).json({
        message: 'Todo deleted successfully',
        todo: deletedTodo
    });
};

export {
    getAllTodos,
    getTodoById,
    createTodo,
    updateTodo,
    deleteTodo
};
