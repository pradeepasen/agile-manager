import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
    BarChart as BarIcon,
    TrendingUp,
    CheckCircle,
    List,
    Sparkles,
    Activity,
    Clock,
    AlertCircle,
    Calendar,
    ArrowRight,
    UserPlus,
    Users
} from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    PointElement,
    LineElement,
    ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import './Dashboard.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    PointElement,
    LineElement,
    ArcElement
);

// --- Sub-components for Form Handling ---

const CreateUserForm = ({ roleToCreate, onSuccess }) => {
    const { user: currentUser } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: roleToCreate, // 'team_lead' or 'team_member'
        team: currentUser.team || 'General'
    });
    const [msg, setMsg] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/auth/create-user', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                setMsg('User created successfully!');
                setFormData({ ...formData, name: '', email: '', password: '' });
                if (onSuccess) onSuccess();
            } else {
                setMsg(data.msg || 'Error creating user');
            }
        } catch (err) {
            setMsg('Server error');
        }
    };

    return (
        <div className="form-card">
            <h4>Add New {roleToCreate === 'team_lead' ? 'Team Lead' : 'Team Member'}</h4>
            {msg && <p className="status-msg">{msg}</p>}
            <form onSubmit={handleSubmit} className="compact-form">
                <input
                    type="text" placeholder="Name" className="input-sm"
                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required
                />
                <input
                    type="email" placeholder="Email" className="input-sm"
                    value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required
                />
                <input
                    type="password" placeholder="Password" className="input-sm"
                    value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required
                />
                {roleToCreate === 'team_lead' && (
                    <input
                        type="text" placeholder="Team Name" className="input-sm"
                        value={formData.team} onChange={e => setFormData({ ...formData, team: e.target.value })} required
                    />
                )}
                <button type="submit" className="btn-sm btn-primary"><UserPlus size={14} /> Create</button>
            </form>
        </div>
    );
};

// --- Dashboard Views ---

const ManagerDashboard = () => {
    // Manager sees global stats, can create Team Leads, and views existing Leads
    const [teamLeads, setTeamLeads] = useState([]);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch('http://localhost:5000/api/auth/users', {
                    headers: { 'x-auth-token': token }
                });
                const data = await res.json();
                setTeamLeads(data.filter(u => u.role === 'team_lead'));
            } catch (err) {
                console.error(err);
            }
        };
        fetchUsers();
    }, [refreshTrigger]);

    const handleSuccess = () => {
        setRefreshTrigger(prev => prev + 1);
    };

    return (
        <div className="dashboard-container">
            <div className="header-section">
                <div>
                    <h2>Manager Overview</h2>
                    <p className="text-secondary">Project Management Console</p>
                </div>
            </div>

            <div className="dashboard-split-layout">
                <div className="main-stats-area">
                    {/* Stats */}
                    <div className="summary-grid">
                        <div className="stat-card">
                            <div className="stat-icon bg-primary-light"><Activity size={24} className="text-primary" /></div>
                            <div className="stat-info">
                                <span className="stat-label">Active Sprints</span>
                                <span className="stat-value">3</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon bg-info-light"><Users size={24} className="text-info" /></div>
                            <div className="stat-info">
                                <span className="stat-label">Teams Managed</span>
                                <span className="stat-value">{teamLeads.length}</span>
                            </div>
                        </div>
                    </div>

                    {/* Team Leads List */}
                    <div className="content-card mt-6">
                        <h3>Team Leads</h3>
                        <div className="task-cards-list">
                            {teamLeads.map(lead => (
                                <div key={lead._id} className="task-row-card">
                                    <div className="avatar-sm bg-primary-light text-primary">
                                        {lead.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="task-content">
                                        <h4>{lead.name}</h4>
                                        <div className="task-meta">
                                            <span>{lead.email}</span>
                                        </div>
                                    </div>
                                    <span className="badge badge-medium">{lead.team}</span>
                                </div>
                            ))}
                            {teamLeads.length === 0 && <p className="text-secondary">No Team Leads created yet.</p>}
                        </div>
                    </div>
                </div>

                <div className="side-panel">
                    <CreateUserForm roleToCreate="team_lead" onSuccess={handleSuccess} />
                </div>
            </div>
        </div>
    );
};

const TeamLeadDashboard = ({ user }) => {
    // Lead sees their team's stats, manages sprints, creates members
    return (
        <div className="dashboard-container">
            <div className="header-section">
                <div>
                    <h2>Team Lead: {user.team}</h2>
                    <p className="text-secondary">Sprint Management & Task Assignment</p>
                </div>
                <Link to="/sprint-planner" className="btn-primary">
                    <Calendar size={18} /> Manage Sprint
                </Link>
            </div>

            <div className="dashboard-split-layout">
                <div className="main-content-area">
                    <div className="summary-grid">
                        <div className="stat-card">
                            <div className="stat-icon bg-success-light"><CheckCircle size={24} className="text-success" /></div>
                            <div className="stat-info">
                                <span className="stat-label">Team Velocity</span>
                                <span className="stat-value">42</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon bg-warning-light"><AlertCircle size={24} className="text-warning" /></div>
                            <div className="stat-info">
                                <span className="stat-label">Unassigned Tasks</span>
                                <span className="stat-value">5</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="side-panel">
                    <CreateUserForm roleToCreate="team_member" />
                </div>
            </div>
        </div>
    );
};

const MemberDashboard = ({ user }) => {
    // Member sees only their tasks
    const [myTasks, setMyTasks] = useState([]);

    useEffect(() => {
        const fetchMyTasks = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/tasks');
                const data = await res.json();
                const userTasks = data.filter(t =>
                    t.assignedTo && user.name &&
                    t.assignedTo.toLowerCase() === user.name.toLowerCase()
                );
                setMyTasks(userTasks);
            } catch (err) {
                console.error(err);
            }
        };
        fetchMyTasks();
    }, [user]);

    return (
        <div className="dashboard-container">
            <div className="header-section">
                <div>
                    <h2>My Tasks</h2>
                    <p className="text-secondary">Start working on your assigned items</p>
                </div>
                <div className="sprint-info-badge">
                    <Clock size={16} /> Sprint Active
                </div>
            </div>

            <div className="task-list-section">
                <div className="task-cards-list">
                    {myTasks.length > 0 ? (
                        myTasks.map(task => (
                            <div key={task._id} className="task-row-card">
                                <div className="task-status-indicator" data-status={task.status.toLowerCase().replace(' ', '-')}></div>
                                <div className="task-content">
                                    <h4>{task.title}</h4>
                                    <div className="task-meta">
                                        <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                                        <span className="points-badge">{task.points} pts</span>
                                    </div>
                                </div>
                                <span className="status-text">{task.status}</span>
                            </div>
                        ))
                    ) : (
                        <p className="text-secondary p-4 text-center">No tasks assigned. Good job!</p>
                    )}
                </div>
            </div>
        </div>
    );
};

const Dashboard = () => {
    const { user } = useAuth();

    if (!user) return <div>Loading...</div>;

    if (user.role === 'manager') return <ManagerDashboard />;
    if (user.role === 'team_lead') return <TeamLeadDashboard user={user} />;
    return <MemberDashboard user={user} />;
};

export default Dashboard;
