import AppError from '../utils/AppError.js';

// Validate Todo ID
export const validateTodoId = (req, res, next) => {
    const rawId = req.params.id;

    if (!/^[1-9]\d*$/.test(rawId)) {
        return next(new AppError('Invalid Todo ID', 400));
    }

    const id = Number(rawId);

    if (!Number.isSafeInteger(id)) {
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

    if (title === undefined && completed === undefined) {
        return next(
            new AppError('At least one field is required', 400)
        );
    }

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