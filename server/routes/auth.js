import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();
const JWT_SECRET = 'sprintaisceretkey123'; // In prod, use process.env

// Register
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        user = new User({ name, email, password, role });
        await user.save();

        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Middleware
const auth = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};

// Get User
router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Create Subordinate User (Manager -> Team Lead, Team Lead -> Team Member)
router.post('/create-user', auth, async (req, res) => {
    try {
        const { name, email, password, role, team } = req.body;

        // Permission Check
        const creatorRole = req.user.role;

        if (creatorRole === 'manager' && role !== 'team_lead') {
            return res.status(403).json({ msg: 'Managers can only create Team Leads' });
        }
        if (creatorRole === 'team_lead' && role !== 'team_member') {
            return res.status(403).json({ msg: 'Team Leads can only create Team Members' });
        }
        if (creatorRole === 'team_member') {
            return res.status(403).json({ msg: 'Team Members cannot create users' });
        }

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        user = new User({
            name,
            email,
            password,
            role,
            team: team || 'General',
            skills: req.body.skills || [],
            availability: req.body.availability || 'Available'
        });
        await user.save();

        res.json({ msg: 'User created successfully', user: { id: user.id, name: user.name, email: user.email, role: user.role, team: user.team } });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get Users (for selection in dropdowns)
router.get('/users', auth, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

export default router;
