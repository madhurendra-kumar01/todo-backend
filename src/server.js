import express from 'express';

import todoRoutes from './routes/todoRoutes.js';
import authRoutes from './routes/authRoutes.js';

import { env } from './config/env.js';
import AppError from './utils/AppError.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);

app.get('/', (req, res) => {
    res.send('Welcome to Todo Backend API');
});

app.use((req, res, next) => {
    next(
        new AppError(
            `Route ${req.method} ${req.originalUrl} not found`,
            404
        )
    );
});

app.use(errorHandler);

app.listen(env.port, () => {
    console.log(`Server is running on port ${env.port}`);
});