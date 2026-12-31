import * as authService from '../services/authService.js';

export const register = async (req, res) => {
    const user = await authService.register(req.body);

    res.status(201).json({
        message: 'Registration successful',
        user
    });
};

export const login = async (req, res) => {
    const result = await authService.login(req.body);

    res.status(200).json({
        message: 'Login successful',
        ...result
    });
};