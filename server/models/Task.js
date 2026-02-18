import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    status: { type: String, enum: ['To Do', 'In Progress', 'Review', 'Done'], default: 'To Do' },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    assignedTo: { type: String, default: 'Unassigned' },
    team: { type: String, default: 'General' },
    points: { type: Number, default: 0 },
    sprint: { type: String, default: 'Sprint 24' },
    risk: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Task', TaskSchema);
