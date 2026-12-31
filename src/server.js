const express = require('express');

const app = express();
const PORT = 3000;

const todoRoutes = require('./routes/todoRoutes');

// Middleware
app.use(express.json());

// Routes
app.use('/api/todos', todoRoutes);

app.get('/', (req, res) => {
    res.send('Welcome to Todo Backend API');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});