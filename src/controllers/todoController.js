let todos = [];
let nextId = 1;

// GET all todos
const getAllTodos = (req, res) => {
    res.status(200).json(todos);
};

// GET a single todo
const getTodoById = (req, res) => {
    const todo = todos.find(
        (item) => item.id === Number(req.params.id)
    );

    if (!todo) {
        return res.status(404).json({
            message: 'Todo not found'
        });
    }

    res.status(200).json(todo);
};

// CREATE a todo
const createTodo = (req, res) => {
    const { title } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: 'Title is required'
        });
    }

    const newTodo = {
        id: nextId++,
        title: title.trim(),
        completed: false
    };

    todos.push(newTodo);

    res.status(201).json(newTodo);
};

// UPDATE a todo
const updateTodo = (req, res) => {
    const todo = todos.find(
        (item) => item.id === Number(req.params.id)
    );

    if (!todo) {
        return res.status(404).json({
            message: 'Todo not found'
        });
    }

    const { title, completed } = req.body;

    if (title !== undefined) {
        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                message: 'Title must be a non-empty string'
            });
        }
        todo.title = title.trim();
    }

    if (completed !== undefined) {
        if (typeof completed !== 'boolean') {
            return res.status(400).json({
                message: 'Completed must be a boolean'
            });
        }
        todo.completed = completed;
    }

    res.status(200).json(todo);
};

// DELETE a todo
const deleteTodo = (req, res) => {
    const index = todos.findIndex(
        (item) => item.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({
            message: 'Todo not found'
        });
    }

    const deletedTodo = todos.splice(index, 1)[0];

    res.status(200).json({
        message: 'Todo deleted successfully',
        todo: deletedTodo
    });
};

module.exports = {
    getAllTodos,
    getTodoById,
    createTodo,
    updateTodo,
    deleteTodo
};
