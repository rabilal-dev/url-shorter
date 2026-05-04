import jwt from 'jsonwebtoken';
import config from '../config/config.js';

export const generateToken = (user) => {
    const payload = {
        id: user.id,
        name: user.name,
        email: user.email,
    };

    return jwt.sign(payload, config.jwtSecret, { expiresIn: '1h' });
};

export const verifyToken = (token) => {
    try {
        return jwt.verify(token, config.jwtSecret);
    } catch (error) {
        console.error('Error verifying token:', error);
        return null;
    }
};
