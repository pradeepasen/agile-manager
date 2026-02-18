import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    AlertCircle,
    CheckCircle,
    Clock,
    Sparkles,
    User,
    Users,
    Calendar
} from 'lucide-react';
import './Tasks.css';

const Tasks = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        priority: 'Medium',
        points: 0,
        risk: 'Low',
        assignedTo: 'Unassigned',
        status: 'To Do',
        team: user?.team || 'General',
        sprint: 'Sprint 24'
    });

    const isManager = user?.role === 'manager';
    const isTeamLead = user?.role === 'team_lead';

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/tasks');
            const data = await res.json();
            setTasks(data);
        } catch (err) {
            console.error('Error fetching tasks:', err);
        }
    };

    const handleCreateTask = async () => {
        try {
            const taskData = { ...newTask };
            // If manager, they might set team. If Lead, they set member/sprint.

            const res = await fetch('http://localhost:5000/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });
            if (res.ok) {
                setShowForm(false);
                setNewTask({
                    title: '', description: '', priority: 'Medium', points: 0,
                    risk: 'Low', assignedTo: 'Unassigned', status: 'To Do',
                    team: user?.team || 'General', sprint: 'Sprint 24'
                });
                fetchTasks();
            }
        } catch (err) {
            console.error('Error creating task:', err);
        }
    };

    return (
        <div className="tasks-container">
            <div className="tasks-header">
                <h2>Backlog & Tasks</h2>
                {(isManager || isTeamLead) && (
                    <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                        <Plus size={18} /> Create Task
                    </button>
                )}
            </div>

            {showForm && (
                <div className="task-form-card">
                    <h3>Create New Task</h3>
                    <div className="task-form">
                        <div className="form-group">
                            <label>Task Title</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="e.g. API Integration"
                                value={newTask.title}
                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Priority</label>
                                <select
                                    className="input"
                                    value={newTask.priority}
                                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                                >
                                    <option>Low</option>
                                    <option>Medium</option>
                                    <option>High</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Story Points</label>
                                <input
                                    type="number"
                                    className="input"
                                    placeholder="0"
                                    value={newTask.points}
                                    onChange={(e) => setNewTask({ ...newTask, points: parseInt(e.target.value) })}
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            {isManager && (
                                <div className="form-group">
                                    <label><Users size={14} /> Assign Team</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="e.g. Frontend Team"
                                        value={newTask.team}
                                        onChange={(e) => setNewTask({ ...newTask, team: e.target.value })}
                                    />
                                </div>
                            )}

                            {(isManager || isTeamLead) && (
                                <div className="form-group">
                                    <label><Calendar size={14} /> Sprint</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="Sprint 24"
                                        value={newTask.sprint}
                                        onChange={(e) => setNewTask({ ...newTask, sprint: e.target.value })}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="form-group">
                            <label>Assign Member (Optional)</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="Name (e.g. Alice)"
                                value={newTask.assignedTo}
                                onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                className="input"
                                rows="3"
                                placeholder="Task details..."
                                value={newTask.description}
                                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                            ></textarea>
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="button" className="btn btn-ai-glow" onClick={handleCreateTask}>
                                <Sparkles size={16} /> Save Task
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="tasks-controls">
                <div className="search-box">
                    <Search size={18} />
                    <input type="text" placeholder="Search tasks..." />
                </div>
                <button className="btn btn-outline">
                    <Filter size={18} /> Filter
                </button>
            </div>

            <div className="tasks-table-container">
                <table className="tasks-table">
                    <thead>
                        <tr>
                            <th>Task Name</th>
                            <th>Team / Sprint</th>
                            <th>Assigned To</th>
                            <th>Priority</th>
                            <th>Status</th>
                            <th>Risk</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.map(task => (
                            <tr key={task._id}>
                                <td>
                                    <div className="task-name-cell">
                                        <span className="task-title">{task.title}</span>
                                        <span className="task-id">TSK-{task._id.slice(-4)}</span>
                                    </div>
                                </td>
                                <td>
                                    <div className="meta-cell">
                                        <span className="badge-team">{task.team}</span>
                                        <span className="text-muted text-xs">{task.sprint}</span>
                                    </div>
                                </td>
                                <td>
                                    <div className="member-cell">
                                        <div className="avatar-sm">{task.assignedTo ? task.assignedTo[0] : '?'}</div>
                                        <span>{task.assignedTo}</span>
                                    </div>
                                </td>
                                <td>
                                    <span className={`badge badge-priority ${task.priority.toLowerCase()}`}>
                                        {task.priority}
                                    </span>
                                </td>
                                <td>
                                    <span className={`status-indicator ${task.status.toLowerCase().replace(' ', '-')}`}>
                                        {task.status}
                                    </span>
                                </td>
                                <td>
                                    <span className={`risk-badge ${task.risk.toLowerCase()}`}>
                                        {task.risk === 'High' && <AlertCircle size={14} />}
                                        {task.risk === 'Medium' && <Clock size={14} />}
                                        {task.risk === 'Low' && <CheckCircle size={14} />}
                                        {task.risk}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Tasks;
