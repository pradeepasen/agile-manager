import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Calendar,
    CheckSquare,
    Users,
    Settings,
    BarChart2,
    LogOut
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const isManager = user?.role === 'manager';
    const isTeamLead = user?.role === 'team_lead';

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="logo-container">
                    <h1>Sprint <span className="text-primary">AI</span></h1>
                </div>
                {user && (
                    <div className="user-role-badge">
                        <span>{user.role.replace('_', ' ').toUpperCase()}</span>
                    </div>
                )}
            </div>

            <nav className="sidebar-nav">
                <ul>
                    <li>
                        <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <LayoutDashboard size={20} />
                            <span>Dashboard</span>
                        </NavLink>
                    </li>

                    {(isManager || isTeamLead) && (
                        <li>
                            <NavLink to="/sprint-planner" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                                <Calendar size={20} />
                                <span>Sprint Planner</span>
                            </NavLink>
                        </li>
                    )}

                    {isManager && (
                        <li>
                            <NavLink to="/team" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                                <Users size={20} />
                                <span>Create Team</span>
                            </NavLink>
                        </li>
                    )}

                    <li>
                        <NavLink to="/tasks" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <CheckSquare size={20} />
                            <span>{(isManager) ? 'All Tasks' : 'My Tasks'}</span>
                        </NavLink>
                    </li>
                </ul>
            </nav>

            <div className="sidebar-footer">
                <div className="user-profile">
                    <div className="avatar">
                        <span>{user?.name?.charAt(0) || 'U'}</span>
                    </div>
                    <div className="user-info">
                        <span className="user-name">{user?.name}</span>
                        <span className="user-role">{user?.role?.replace('_', ' ')}</span>
                    </div>
                </div>
                <button onClick={logout} className="logout-btn">
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
