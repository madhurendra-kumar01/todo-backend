import express from 'express';
import todoRoutes from './routes/todoRoutes.js';

const app = express();
const PORT = 3000;

app.use(express.json());

app.use('/api/todos', todoRoutes);

app.get('/', (req, res) => {
    res.send('Welcome to Todo Backend API');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});