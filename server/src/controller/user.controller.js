import redis from "../config/redis.js";
import User from "../model/user.js";
import { generateToken } from "../utils/jwt.js";

const userControllers = {};

userControllers.createUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create new user
        const newUser = new User({ name, email, password });
        await newUser.save();

        res.status(201).json({ message: 'User created successfully', user: newUser });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

userControllers.getUser = async (req, res) => {
    try {
        const { id } = req.user; // Assuming user ID is available in req.user after authentication
        redis.get(`user:${id}`, async (err, cachedUser) => {
            if (err) {
                console.error('Error fetching user from Redis:', err);
                return res.status(500).json({ message: 'Internal server error' });
            }

            if (cachedUser) {
                console.log('User fetched from Redis cache');
                return res.status(200).json({ user: JSON.parse(cachedUser) });
            }

            // If not in cache, fetch from database
            const user = await User.findById(id);
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            // Cache the user data in Redis for future requests
            redis.setex(`user:${id}`, 3600, JSON.stringify(user)); // Cache for 1 hour

            console.log('User fetched from database and cached in Redis');
            res.status(200).json({ user });
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

userControllers.updateUser = async (req, res) => {
    try {
        const { id } = req.user; // Assuming user ID is available in req.user after authentication

        // Find user by ID and update
        const updatedUser = await User.findByIdAndUpdate(id, { ...req.body }, { new: true });
        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ message: 'User updated successfully', user: updatedUser });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

userControllers.deleteUser = async (req, res) => {
    try {
        const { id } = req.user; // Assuming user ID is available in req.user after authentication
        // Find user by ID and delete
        const deletedUser = await User.findByIdAndDelete(id);
        if (!deletedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

userControllers.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Check password (this is a placeholder, implement proper hashing in production)
        if (user.password !== password) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const token = await generateToken(user);

        res.status(200).json({ message: 'Login successful', token ,user});
    } catch (error) {
        console.error('Error logging in user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};



export default userControllers;