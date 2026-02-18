import React from 'react';
import { Mail, Phone, Calendar, MoreVertical, Briefcase } from 'lucide-react';
import './Team.css';

const Team = () => {
    const teamMembers = [
        {
            id: 1,
            name: 'Alice Johnson',
            role: 'Frontend Dev',
            skills: ['React', 'CSS', 'TypeScript'],
            workload: 75,
            availability: 'Available',
            avatar: 'AJ',
            email: 'alice@sprintai.com'
        },
        {
            id: 2,
            name: 'Bob Smith',
            role: 'Backend Dev',
            skills: ['Node.js', 'MongoDB', 'AWS'],
            workload: 45,
            availability: 'In Meeting',
            avatar: 'BS',
            email: 'bob@sprintai.com'
        },
        {
            id: 3,
            name: 'Charlie Davis',
            role: 'UI/UX Designer',
            skills: ['Figma', 'Sketch', 'Prototyping'],
            workload: 90,
            availability: 'Busy',
            avatar: 'CD',
            email: 'charlie@sprintai.com'
        },
        {
            id: 4,
            name: 'Diana Evans',
            role: 'Product Owner',
            skills: ['Agile', 'Scrum', 'Jira'],
            workload: 60,
            availability: 'Available',
            avatar: 'DE',
            email: 'diana@sprintai.com'
        },
        {
            id: 5,
            name: 'Eve Foster',
            role: 'DevOps Engineer',
            skills: ['Docker', 'K8s', 'CI/CD'],
            workload: 30,
            availability: 'Available',
            avatar: 'EF',
            email: 'eve@sprintai.com'
        }
    ];

    const getWorkloadColor = (load) => {
        if (load > 80) return 'danger';
        if (load > 60) return 'warning';
        return 'success';
    };

    return (
        <div className="team-container">
            <div className="team-header">
                <h2>Team Members</h2>
                <button className="btn btn-primary">
                    <Briefcase size={18} /> Add Member
                </button>
            </div>

            <div className="team-grid">
                {teamMembers.map(member => (
                    <div className="member-card" key={member.id}>
                        <div className="card-header">
                            <div className={`status-dot ${member.availability.replace(' ', '-').toLowerCase()}`}></div>
                            <button className="options-btn">
                                <MoreVertical size={18} />
                            </button>
                        </div>

                        <div className="member-info">
                            <div className="avatar-lg">{member.avatar}</div>
                            <h3>{member.name}</h3>
                            <span className="role">{member.role}</span>
                        </div>

                        <div className="skills-section">
                            {member.skills.map(skill => (
                                <span className="skill-tag" key={skill}>{skill}</span>
                            ))}
                        </div>

                        <div className="workload-section">
                            <div className="workload-header">
                                <span>Current Workload</span>
                                <span className={`workload-value text-${getWorkloadColor(member.workload)}`}>
                                    {member.workload}%
                                </span>
                            </div>
                            <div className="progress-bar-sm">
                                <div
                                    className={`progress-fill bg-${getWorkloadColor(member.workload)}`}
                                    style={{ width: `${member.workload}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="contact-actions">
                            <button className="icon-action"><Mail size={18} /></button>
                            <button className="icon-action"><Calendar size={18} /></button>
                            <button className="btn-profile">View Profile</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Team;
