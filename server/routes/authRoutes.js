const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config');
const logger = require('../utils/logger');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 login requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: { msg: 'Too many login attempts from this IP, please try again after 15 minutes' },
});

// @route   POST api/auth/register
router.post('/register',
    // Validation and sanitization
    body('name').trim().escape(),
    body('username').trim().isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, username, password } = req.body;
        // Double check even with validator
        if (!name || !username || !password) {
            return res.status(400).json({ msg: 'Please provide name, username, and password' });
        }
        if (password.length < 6) {
            return res.status(400).json({ msg: 'Password must be at least 6 characters long' });
        }

        try {
            let user = await User.findOne({ username: username.toLowerCase() });
            if (user) {
                return res.status(400).json({ msg: 'Username already exists' });
            }

            user = new User({ name, username: username.toLowerCase(), password });
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
            await user.save();

            const payload = { user: { id: user.id, username: user.username, name: user.name } };
            jwt.sign(payload, config.jwtSecret, { expiresIn: '8h' }, (err, token) => {
                if (err) throw err;
                res.status(201).json({ token, user: payload.user });
            });
        } catch (err) {
            logger.error(err.message, 'Server error during registration');
            res.status(500).send('Server error');
        }
    });

// @route   POST api/auth/login
router.post('/login', loginLimiter, async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ msg: 'Please enter all fields' });
    }

    try {
        const user = await User.findOne({ username: username.toLowerCase() });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        const payload = { user: { id: user.id, username: user.username, name: user.name } };
        jwt.sign(payload, config.jwtSecret, { expiresIn: '8h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: payload.user });
        });
    } catch (err) {
        logger.error(err.message, 'Server error during login');
        res.status(500).send('Server error');
    }
});

module.exports = router;
