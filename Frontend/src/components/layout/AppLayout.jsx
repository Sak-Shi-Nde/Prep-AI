import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../../features/auth/hooks/useAuth';
import {
    LayoutDashboard,
    FileText,
    Target,
    HelpCircle,
    Mic,
    Compass,
    History,
    User,
    LogOut,
    Sparkles,
    Menu,
    X,
    ChevronRight,
    Award
} from 'lucide-react';
import './AppLayout.scss';

const NAV_ITEMS = [
    {
        name: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
        color: '#7657E8'
    },
    {
        name: 'Resume Analyzer',
        path: '/resume-analyzer',
        icon: FileText,
        color: '#FF6B81'
    },
    {
        name: 'Job Description Matcher',
        path: '/job-matcher',
        icon: Target,
        color: '#35B8D5'
    },
    {
        name: 'Interview Prep Q&A',
        path: '/interview-prep',
        icon: HelpCircle,
        color: '#F59E0B'
    },
    {
        name: 'AI Mock Interview',
        path: '/mock-interview',
        icon: Mic,
        color: '#10B981',
        badge: 'Interactive'
    },
    {
        name: 'Learning Roadmap',
        path: '/roadmap',
        icon: Compass,
        color: '#8B5CF6'
    },
    {
        name: 'History & Records',
        path: '/history',
        icon: History,
        color: '#6366F1'
    },
    {
        name: 'Student Profile',
        path: '/profile',
        icon: User,
        color: '#EC4899'
    }
];

export const AppLayout = () => {
    const { user, handleLogout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const activeItem = NAV_ITEMS.find(item => location.pathname.startsWith(item.path)) || NAV_ITEMS[0];
    const userInitial = user?.fullName ? user.fullName.charAt(0).toUpperCase() : (user?.username ? user.username.charAt(0).toUpperCase() : 'S');

    return (
        <div className="app-layout">
            {/* Mobile Header */}
            <div className="mobile-header">
                <div className="brand" onClick={() => navigate('/dashboard')}>
                    <div className="brand-icon">
                        <Sparkles size={18} />
                    </div>
                    <span className="brand-name">Prep<span>AI</span></span>
                </div>
                <button
                    className="mobile-toggle"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label="Toggle Navigation"
                >
                    {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>

            {/* Sidebar Overlay for Mobile */}
            {mobileMenuOpen && (
                <div className="sidebar-backdrop" onClick={() => setMobileMenuOpen(false)} />
            )}

            {/* Sidebar Navigation */}
            <aside className={`app-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
                <div className="sidebar-top">
                    {/* Brand Logo */}
                    <div className="sidebar-brand" onClick={() => { navigate('/dashboard'); setMobileMenuOpen(false); }}>
                        <div className="brand-icon">
                            <Sparkles size={20} />
                        </div>
                        <div className="brand-text">
                            <span className="brand-name">Prep<span>AI</span></span>
                            <span className="brand-tag">Student Career Suite</span>
                        </div>
                    </div>

                    {/* Student Mini Profile */}
                    <div className="student-profile-chip" onClick={() => { navigate('/profile'); setMobileMenuOpen(false); }}>
                        <div className="avatar-circle">
                            {userInitial}
                        </div>
                        <div className="profile-details">
                            <span className="student-name">{user?.fullName || user?.username || 'Student'}</span>
                            <span className="student-role">{user?.targetJobRole || 'Full Stack Engineer'}</span>
                        </div>
                        <ChevronRight size={16} className="arrow-icon" />
                    </div>

                    {/* Nav Links */}
                    <nav className="nav-menu">
                        <span className="nav-section-label">Main Learning Hub</span>
                        {NAV_ITEMS.map((item) => {
                            const IconComponent = item.icon;
                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    <div className="nav-icon-wrapper" style={{ color: item.color }}>
                                        <IconComponent size={19} />
                                    </div>
                                    <span className="nav-label">{item.name}</span>
                                    {item.badge && <span className="nav-badge">{item.badge}</span>}
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                {/* Sidebar Footer */}
                <div className="sidebar-bottom">
                    <div className="sidebar-promo-card">
                        <div className="promo-header">
                            <Award size={18} className="promo-icon" />
                            <span>Job Ready 2026</span>
                        </div>
                        <p>Practice mock interviews to boost recruiter call rates.</p>
                        <button
                            className="btn btn-secondary promo-btn"
                            onClick={() => { navigate('/mock-interview'); setMobileMenuOpen(false); }}
                        >
                            <Mic size={14} /> Start Mock Session
                        </button>
                    </div>

                    <button className="logout-btn" onClick={async () => { await handleLogout(); navigate('/login'); }}>
                        <LogOut size={17} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Viewport */}
            <div className="app-main">
                {/* Top Header */}
                <header className="app-header">
                    <div className="header-left">
                        <h1 className="header-title">{activeItem.name}</h1>
                        <span className="header-subtitle">
                            Empowering your career with GenAI precision
                        </span>
                    </div>

                    <div className="header-right">
                        {user?.collegeName && (
                            <div className="college-pill">
                                🎓 <span>{user.collegeName}</span>
                            </div>
                        )}
                        <div className="role-pill">
                            🎯 <span>{user?.targetJobRole || 'Engineering'}</span>
                        </div>
                        <button
                            className="btn btn-primary new-prep-btn"
                            onClick={() => navigate('/interview-prep')}
                        >
                            <Sparkles size={16} />
                            <span>+ New Strategy</span>
                        </button>
                    </div>
                </header>

                {/* Content Container */}
                <main className="content-container">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
