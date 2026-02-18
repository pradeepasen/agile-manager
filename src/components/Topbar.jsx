import React from 'react';
import { Search, Bell, ChevronDown } from 'lucide-react';
import './Topbar.css';

const Topbar = () => {
    return (
        <header className="topbar">
            <div className="topbar-left">
                <h1 className="topbar-title">Dashboard</h1>
                <div className="sprint-selector">
                    <span>Current Sprint: Sprint-24</span>
                    <ChevronDown size={16} />
                </div>
            </div>

            <div className="topbar-right">
                <div className="search-bar">
                    <Search size={18} className="search-icon" />
                    <input type="text" placeholder="Search tasks, members..." />
                    <span className="search-shortcut">Ctrl K</span>
                </div>

                <button className="icon-btn">
                    <Bell size={20} />
                    <span className="badge-pulse"></span>
                </button>

                <div className="user-profile">
                    <div className="avatar">JD</div>
                    <div className="user-info">
                        <span className="user-name">John Doe</span>
                        <span className="user-role">Product Owner</span>
                    </div>
                    <ChevronDown size={16} className="profile-options" />
                </div>
            </div>
        </header>
    );
};

export default Topbar;
