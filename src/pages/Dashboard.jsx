import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    Users, Activity, Calendar, CheckCircle,
    AlertCircle, Plus, UserPlus, Clock, ChevronRight,
    Search, Filter, Briefcase
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import './Dashboard.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

const CreateUserForm = ({ roleToCreate, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: roleToCreate,
        team: 'General'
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
                setFormData({ name: '', email: '', password: '', role: roleToCreate, team: 'General' });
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
            <h4>Register {roleToCreate.replace('_', ' ')}</h4>
            {msg && <p className="status-msg">{msg}</p>}
            <form onSubmit={handleSubmit} className="compact-form">
                <input
                    type="text" placeholder="Full Name" className="input-sm"
                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required
                />
                <input
                    type="email" placeholder="Email Address" className="input-sm"
                    value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required
                />
                <input
                    type="password" placeholder="Set Password" className="input-sm"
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

const CreateTeamForm = ({ onSuccess, teamLeads }) => {
    const [formData, setFormData] = useState({
        name: '',
        leader: '',
        description: ''
    });
    const [msg, setMsg] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/teams', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                setMsg('Team created successfully!');
                setFormData({ name: '', leader: '', description: '' });
                if (onSuccess) onSuccess();
            } else {
                setMsg(data.msg || 'Error creating team');
            }
        } catch (err) {
            setMsg('Server error');
        }
    };

    return (
        <div className="form-card mt-4 fade-in">
            <h4>Develop New Team</h4>
            {msg && <p className="status-msg">{msg}</p>}
            <form onSubmit={handleSubmit} className="compact-form">
                <input
                    type="text" placeholder="Unique Team Name" className="input-sm"
                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required
                />

                <select
                    className="input-sm"
                    value={formData.leader}
                    onChange={e => setFormData({ ...formData, leader: e.target.value })}
                    required
                >
                    <option value="">Choose Designated Leader</option>
                    {teamLeads.map(lead => (
                        <option key={lead._id} value={lead.name}>{lead.name}</option>
                    ))}
                </select>

                <textarea
                    placeholder="Team Goals & Description" className="input-sm"
                    value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
                <button type="submit" className="btn-sm btn-primary"><Users size={14} /> Register Team</button>
            </form>
        </div>
    );
};

// --- Dashboard Views ---

const ManagerDashboard = () => {
    const [teamLeads, setTeamLeads] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [teams, setTeams] = useState([]);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [selectedTeam, setSelectedTeam] = useState('All');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const userRes = await fetch('http://localhost:5000/api/auth/users', {
                    headers: { 'x-auth-token': token }
                });
                const userData = await userRes.json();
                setAllUsers(userData);
                setTeamLeads(userData.filter(u => u.role === 'team_lead'));

                const teamRes = await fetch('http://localhost:5000/api/teams', {
                    headers: { 'x-auth-token': token }
                });
                const teamData = await teamRes.json();
                setTeams(teamData);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, [refreshTrigger]);

    const handleSuccess = () => setRefreshTrigger(prev => prev + 1);

    const getMemberCount = (teamName) => {
        return allUsers.filter(u => u.team === teamName).length;
    };

    return (
        <div className="dashboard-container">
            <div className="header-section">
                <div>
                    <h2>Executive Project Overview</h2>
                    <p className="text-secondary">Centralized Management & Resource Allocation</p>
                </div>
            </div>

            <div className="dashboard-split-layout">
                <div className="main-stats-area">
                    <div className="summary-grid">
                        <div className="stat-card">
                            <div className="stat-icon bg-primary-light"><Activity size={24} className="text-primary" /></div>
                            <div className="stat-info">
                                <span className="stat-label">Active Deployments</span>
                                <span className="stat-value">3</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon bg-info-light"><Users size={24} className="text-info" /></div>
                            <div className="stat-info">
                                <span className="stat-label">Total Organizations</span>
                                <span className="stat-value">{teams.length}</span>
                            </div>
                        </div>
                    </div>

                    <div className="content-card mt-6 fade-in">
                        <div className="section-header">
                            <h3>Organizational Matrix</h3>
                            <div className="filter-controls">
                                <Filter size={14} />
                                <select
                                    className="input-xs"
                                    onChange={(e) => setSelectedTeam(e.target.value)}
                                >
                                    <option value="All">Global View</option>
                                    {teams.map(t => <option key={t._id} value={t.name}>{t.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="team-grid">
                            {teams.map(team => (
                                <div
                                    key={team._id}
                                    className={`team-card-dynamic ${selectedTeam === team.name ? 'active' : ''}`}
                                    onClick={() => setSelectedTeam(team.name)}
                                >
                                    <div className="team-card-header">
                                        <h4>{team.name}</h4>
                                        <span className="member-badge">{getMemberCount(team.name)} Staff</span>
                                    </div>
                                    <div className="team-card-body">
                                        <div className="leader-pill">
                                            <div className="avatar-xs">
                                                {team.leader.charAt(0).toUpperCase()}
                                            </div>
                                            <span>{team.leader}</span>
                                        </div>
                                        <p className="desc-text">{team.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="content-card mt-6">
                        <h3>Resource Productivity Index</h3>
                        <div className="chart-container-sm">
                            <Bar
                                data={{
                                    labels: teamLeads.map(l => l.name),
                                    datasets: [{
                                        label: 'Estimated Velocity',
                                        data: teamLeads.map(() => Math.floor(Math.random() * 20) + 30),
                                        backgroundColor: 'rgba(99, 102, 241, 0.7)',
                                        borderRadius: 8
                                    }]
                                }}
                                options={{ responsive: true, maintainAspectRatio: false }}
                            />
                        </div>
                    </div>

                    <div className="content-card mt-6 slide-up">
                        <div className="section-header">
                            <h3>Personnel Roster: {selectedTeam === 'All' ? 'Global' : selectedTeam}</h3>
                            <span className="text-secondary text-xs">{allUsers.filter(u => selectedTeam === 'All' || u.team === selectedTeam).length} Active Members</span>
                        </div>
                        <div className="task-cards-list">
                            {allUsers
                                .filter(u => selectedTeam === 'All' || u.team === selectedTeam)
                                .map(user => (
                                    <div key={user._id} className="task-row-card personnel-row">
                                        <div className="avatar-sm bg-primary-light text-primary">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="task-content">
                                            <h4>{user.name}</h4>
                                            <div className="task-meta">
                                                <span className="role-tag">{user.role.replace('_', ' ')}</span>
                                                <span className="email-link">{user.email}</span>
                                            </div>
                                        </div>
                                        <div className="team-indicator">
                                            <Briefcase size={12} />
                                            <span>{user.team}</span>
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </div>

                <div className="side-panel">
                    <CreateTeamForm onSuccess={handleSuccess} teamLeads={teamLeads} />
                    <CreateUserForm roleToCreate="team_lead" onSuccess={handleSuccess} />
                </div>
            </div>
        </div>
    );
};

const TeamLeadDashboard = ({ user }) => {
    return (
        <div className="dashboard-container">
            <div className="header-section">
                <div>
                    <h2>Team Operations: {user.team}</h2>
                    <p className="text-secondary">Execution & Sprint Orchestration</p>
                </div>
                <Link to="/sprint-planner" className="btn-primary">
                    <Calendar size={18} /> Orchestrate Sprint
                </Link>
            </div>

            <div className="dashboard-split-layout">
                <div className="main-content-area">
                    <div className="summary-grid">
                        <div className="stat-card">
                            <div className="stat-icon bg-success-light"><CheckCircle size={24} className="text-success" /></div>
                            <div className="stat-info">
                                <span className="stat-label">Operational Velocity</span>
                                <span className="stat-value">42</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon bg-warning-light"><AlertCircle size={24} className="text-warning" /></div>
                            <div className="stat-info">
                                <span className="stat-label">Backlog Items</span>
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
                    <h2>Operational Tasks</h2>
                    <p className="text-secondary">Assigned Mission Items</p>
                </div>
                <div className="sprint-info-badge">
                    <Activity size={16} /> Status: Online
                </div>
            </div>

            <div className="dashboard-split-layout">
                <div className="main-content-area">
                    <div className="content-card">
                        <h3>Objective Distribution</h3>
                        <div className="chart-container-md">
                            <Doughnut
                                data={{
                                    labels: ['Backlog', 'In-Progress', 'Finalized'],
                                    datasets: [{
                                        data: [
                                            myTasks.filter(t => t.status === 'To Do').length,
                                            myTasks.filter(t => t.status === 'In Progress').length,
                                            myTasks.filter(t => t.status === 'Done').length
                                        ],
                                        backgroundColor: ['#f3f4f6', '#6366f1', '#10b981'],
                                        borderWidth: 0,
                                        hoverOffset: 10
                                    }]
                                }}
                                options={{ cutout: '75%', plugins: { legend: { position: 'bottom' } } }}
                            />
                        </div>
                    </div>
                </div>

                <div className="side-panel">
                    <div className="content-card">
                        <h3>Task Pipeline</h3>
                        <div className="task-cards-list">
                            {myTasks.length > 0 ? (
                                myTasks.map(task => (
                                    <div key={task._id} className="task-row-card pulse-on-hover">
                                        <div className="task-status-indicator" data-status={task.status.toLowerCase().replace(' ', '-')}></div>
                                        <div className="task-content">
                                            <h4>{task.title}</h4>
                                            <div className="task-meta">
                                                <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                                            </div>
                                        </div>
                                        <ChevronRight size={16} className="text-secondary" />
                                    </div>
                                ))
                            ) : <p className="text-secondary">Objective cleared.</p>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Dashboard = () => {
    const { user } = useAuth();
    if (!user) return <div className="loading-screen">Authenticating Matrix...</div>;

    if (user.role === 'manager') return <ManagerDashboard />;
    if (user.role === 'team_lead') return <TeamLeadDashboard user={user} />;
    return <MemberDashboard user={user} />;
};

export default Dashboard;
