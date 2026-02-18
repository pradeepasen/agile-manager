import React, { useState, useEffect } from 'react';
import { Mail, Phone, Calendar, MoreVertical, Briefcase, Plus, X, UserPlus, Filter, Search } from 'lucide-react';
import './Team.css';

const Team = () => {
    const [teamMembers, setTeamMembers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('All');

    const [newMember, setNewMember] = useState({
        name: '',
        email: '',
        password: 'password123',
        role: 'team_member',
        team: 'General',
        skills: '',
        availability: 'Available'
    });

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const [usersRes, tasksRes] = await Promise.all([
                fetch('http://localhost:5000/api/auth/users', {
                    headers: { 'x-auth-token': token }
                }),
                fetch('http://localhost:5000/api/tasks')
            ]);

            const usersData = await usersRes.json();
            const tasksData = await tasksRes.json();

            setTeamMembers(usersData);
            setTasks(tasksData);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching data:', err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddMember = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/auth/create-user', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({
                    ...newMember,
                    skills: newMember.skills.split(',').map(s => s.trim()).filter(s => s !== '')
                })
            });

            if (res.ok) {
                setShowAddForm(false);
                setNewMember({ name: '', email: '', password: 'password123', role: 'team_member', team: 'General' });
                fetchData();
            } else {
                const data = await res.json();
                alert(data.msg || 'Error adding member');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const calculateWorkload = (userName) => {
        const userTasks = tasks.filter(t => t.assignedTo && t.assignedTo.toLowerCase() === userName.toLowerCase());
        const totalTasks = userTasks.length;
        if (totalTasks === 0) return 0;

        // Let's say workload is 20% per active task (To Do or In Progress)
        const activeTasks = userTasks.filter(t => t.status !== 'Done').length;
        const workload = activeTasks * 20;
        return Math.min(workload, 100);
    };

    const getWorkloadColor = (load) => {
        if (load >= 80) return 'danger';
        if (load >= 50) return 'warning';
        return 'success';
    };

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    const filteredMembers = teamMembers.filter(member => {
        const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = filterRole === 'All' || member.role === filterRole;
        return matchesSearch && matchesRole;
    });

    if (loading) return <div className="loading-container">Authenticating Team Matrix...</div>;

    return (
        <div className="team-container">
            <div className="team-header">
                <div>
                    <h2>Team Engineering Matrix</h2>
                    <p className="text-secondary">Resource management and organizational oversight</p>
                </div>
                <div className="header-actions">
                    <div className="search-bar">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search operatives..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
                        <Plus size={18} /> Add Operative
                    </button>
                </div>
            </div>

            <div className="team-controls">
                <div className="filter-group">
                    <Filter size={16} />
                    <button
                        className={`filter-btn ${filterRole === 'All' ? 'active' : ''}`}
                        onClick={() => setFilterRole('All')}
                    >All</button>
                    <button
                        className={`filter-btn ${filterRole === 'manager' ? 'active' : ''}`}
                        onClick={() => setFilterRole('manager')}
                    >Managers</button>
                    <button
                        className={`filter-btn ${filterRole === 'team_lead' ? 'active' : ''}`}
                        onClick={() => setFilterRole('team_lead')}
                    >Leads</button>
                    <button
                        className={`filter-btn ${filterRole === 'team_member' ? 'active' : ''}`}
                        onClick={() => setFilterRole('team_member')}
                    >Members</button>
                </div>
                <span className="operatives-count">{filteredMembers.length} Active Operatives</span>
            </div>

            {showAddForm && (
                <div className="modal-overlay">
                    <div className="member-form-card">
                        <div className="form-header">
                            <h3><UserPlus /> Deploy New Operative</h3>
                            <button className="close-btn" onClick={() => setShowAddForm(false)}><X /></button>
                        </div>
                        <form onSubmit={handleAddMember}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Full Identity</label>
                                    <input
                                        type="text" required placeholder="John Doe"
                                        value={newMember.name}
                                        onChange={e => setNewMember({ ...newMember, name: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Comms Link (Email)</label>
                                    <input
                                        type="email" required placeholder="john@sprintai.com"
                                        value={newMember.email}
                                        onChange={e => setNewMember({ ...newMember, email: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Operational Role</label>
                                    <select
                                        value={newMember.role}
                                        onChange={e => setNewMember({ ...newMember, role: e.target.value })}
                                    >
                                        <option value="team_member">Team Member</option>
                                        <option value="team_lead">Team Lead</option>
                                        <option value="manager">Manager</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Assigned Team</label>
                                    <input
                                        type="text" placeholder="e.g. Frontend Core"
                                        value={newMember.team}
                                        onChange={e => setNewMember({ ...newMember, team: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Technical Skills (Comma Separated)</label>
                                    <input
                                        type="text" placeholder="React, Node, CSS"
                                        value={newMember.skills}
                                        onChange={e => setNewMember({ ...newMember, skills: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Initial Availability</label>
                                    <select
                                        value={newMember.availability}
                                        onChange={e => setNewMember({ ...newMember, availability: e.target.value })}
                                    >
                                        <option value="Available">Available</option>
                                        <option value="Busy">Busy</option>
                                        <option value="In Meeting">In Meeting</option>
                                        <option value="Away">Away</option>
                                    </select>
                                </div>
                            </div>
                            <button type="submit" className="submit-btn-full">Activate Operative</button>
                        </form>
                    </div>
                </div>
            )}

            <div className="team-grid">
                {filteredMembers.map(member => {
                    const workload = calculateWorkload(member.name);
                    const workloadColor = getWorkloadColor(workload);

                    return (
                        <div className="member-card fade-in" key={member._id}>
                            <div className="card-header">
                                <div className={`status-dot-sm ${member.availability?.toLowerCase().replace(' ', '-') || 'available'}`}></div>
                                <span className={`role-badge ${member.role}`}>{member.role.replace('_', ' ')}</span>
                                <button className="options-btn">
                                    <MoreVertical size={18} />
                                </button>
                            </div>

                            <div className="member-info">
                                <div className="avatar-lg">{getInitials(member.name)}</div>
                                <h3>{member.name}</h3>
                                <span className="team-text"><Briefcase size={14} /> {member.team}</span>
                            </div>

                            <div className="skills-section-mini">
                                {(member.skills || []).slice(0, 3).map(skill => (
                                    <span className="skill-tag-xs" key={skill}>{skill}</span>
                                ))}
                                {member.skills?.length > 3 && <span className="skill-tag-xs">+{member.skills.length - 3}</span>}
                            </div>

                            <div className="workload-section">
                                <div className="workload-header">
                                    <span>Workload Index</span>
                                    <span className={`workload-value text-${workloadColor}`}>
                                        {workload}%
                                    </span>
                                </div>
                                <div className="progress-bar-sm">
                                    <div
                                        className={`progress-fill bg-${workloadColor}`}
                                        style={{ width: `${workload}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="contact-actions">
                                <button className="icon-action" title={member.email}><Mail size={18} /></button>
                                <button className="icon-action"><Calendar size={18} /></button>
                                <button className="btn-profile">Interrogate Profile</button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Team;
