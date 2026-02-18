import mongoose from 'mongoose';

const TeamSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    leader: { type: String, required: true }, // Name of the team lead
    description: { type: String },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Team', TeamSchema);
