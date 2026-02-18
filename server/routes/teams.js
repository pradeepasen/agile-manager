import express from 'express';
import Team from '../models/Team.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = 'sprintaisceretkey123';

// Middleware to verify token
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

// Create Team (Manager only)
router.post('/', auth, async (req, res) => {
    try {
        if (req.user.role !== 'manager') {
            return res.status(403).json({ msg: 'Only managers can create teams' });
        }
        const { name, leader, description } = req.body;
        let team = await Team.findOne({ name });
        if (team) return res.status(400).json({ msg: 'Team already exists' });

        team = new Team({ name, leader, description });
        await team.save();
        res.json(team);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get all teams
router.get('/', auth, async (req, res) => {
    try {
        const teams = await Team.find();
        res.json(teams);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

export default router;
