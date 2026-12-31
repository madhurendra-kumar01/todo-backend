import AppError from '../utils/AppError.js';

// Validate Todo ID
export const validateTodoId = (req, res, next) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return next(new AppError('Invalid Todo ID', 400));
    }

    req.todoId = id;
    next();
};

// Validate creation data
export const validateCreateTodo = (req, res, next) => {
    const { title } = req.body ?? {};

    if (typeof title !== 'string' || !title.trim()) {
        return next(new AppError('Title is required', 400));
    }

    next();
};

// Validate update data
export const validateUpdateTodo = (req, res, next) => {
    const { title, completed } = req.body ?? {};

    if (title !== undefined) {
        if (typeof title !== 'string' || !title.trim()) {
            return next(
                new AppError('Title must be a non-empty string', 400)
            );
        }
    }

    if (completed !== undefined && typeof completed !== 'boolean') {
        return next(
            new AppError('Completed must be a boolean', 400)
        );
    }

    next();
};