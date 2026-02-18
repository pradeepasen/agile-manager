import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['manager', 'team_lead', 'team_member'], default: 'manager' },
    team: { type: String, default: 'General' },
    skills: { type: [String], default: [] },
    availability: { type: String, enum: ['Available', 'Busy', 'In Meeting', 'Away'], default: 'Available' },
    workload: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

UserSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

export default mongoose.model('User', UserSchema);
