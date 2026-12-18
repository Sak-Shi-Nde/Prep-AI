import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { dashboardApi } from '../../services/api';
import {
    Sparkles,
    FileText,
    Target,
    HelpCircle,
    Mic,
    Compass,
    TrendingUp,
    CheckCircle2,
    Clock,
    ArrowUpRight,
    Award,
    AlertCircle,
    BookOpen,
    BarChart3
} from 'lucide-react';
import './Dashboard.scss';

export const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const data = await dashboardApi.getStats();
                setStats(data.stats);
            } catch (err) {
                console.error("Dashboard error:", err);
                setError(err.response?.data?.message || err.message || "Failed to load dashboard data");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner-bubble" />
                <p>Curating your career dashboard...</p>
            </div>
        );
    }

    const studentName = stats?.studentName || "Student";
    const targetJobRole = stats?.targetJobRole || "Full Stack Developer";
    const totalSessions = stats?.totalInterviewSessions || 0;
    const resumeScore = stats?.resumeAnalysisScore ?? null;
    const jobMatchScore = stats?.jobMatchScore ?? null;
    const mockAvg = stats?.mockPerformance?.averageScore ?? null;
    const learningProgress = stats?.learningProgress ?? 0;
    const skillsToImprove = stats?.skillsToImprove || [];
    const recentActivities = stats?.recentActivities || [];

    return (
        <div className="student-dashboard">
            {/* Welcome Banner */}
            <section className="welcome-banner">
                <div className="banner-content">
                    <div className="badge badge--purple">
                        <Sparkles size={13} />
                        <span>AI Powered Career Accelerator</span>
                    </div>
                    <h1>
                        Welcome back, <span className="highlight-name">{studentName}</span>! 👋
                    </h1>
                    <p>
                        Targeting <strong>{targetJobRole}</strong>. Here is your personalized interview readiness breakdown.
                    </p>
                </div>

                <div className="banner-actions">
                    <button className="btn btn-secondary" onClick={() => navigate('/mock-interview')}>
                        <Mic size={16} />
                        <span>Start Mock Interview</span>
                    </button>
                    <button className="btn btn-primary" onClick={() => navigate('/interview-prep')}>
                        <Sparkles size={16} />
                        <span>New Prep Session</span>
                    </button>
                </div>
            </section>

            {/* Error Notification */}
            {error && (
                <div className="dashboard-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {/* 4 Primary Metric Pastel Cards */}
            <section className="metrics-grid">
                {/* 1. Total Sessions */}
                <div className="card metric-card card-pastel-purple" onClick={() => navigate('/history')}>
                    <div className="metric-header">
                        <span className="metric-label">Total Prep Sessions</span>
                        <div className="icon-bubble icon-bubble--purple">
                            <BookOpen size={20} />
                        </div>
                    </div>
                    <div className="metric-value-row">
                        <span className="metric-value">{totalSessions}</span>
                        <span className="metric-pill metric-pill--purple">Active Dossiers</span>
                    </div>
                    <p className="metric-desc">Interview question sets and mock tests completed</p>
                </div>

                {/* 2. Resume ATS Score */}
                <div className="card metric-card card-pastel-pink" onClick={() => navigate('/resume-analyzer')}>
                    <div className="metric-header">
                        <span className="metric-label">Resume ATS Score</span>
                        <div className="icon-bubble icon-bubble--pink">
                            <FileText size={20} />
                        </div>
                    </div>
                    <div className="metric-value-row">
                        <span className="metric-value">
                            {resumeScore !== null ? `${resumeScore}%` : '—'}
                        </span>
                        <span className="metric-pill metric-pill--pink">
                            {resumeScore !== null ? (resumeScore >= 75 ? 'ATS Optimized' : 'Needs Polish') : 'Not Scanned'}
                        </span>
                    </div>
                    <p className="metric-desc">
                        {resumeScore !== null ? 'Recruiter searchability benchmark' : 'Upload resume to check ATS pass rate'}
                    </p>
                </div>

                {/* 3. Job Match Rating */}
                <div className="card metric-card card-pastel-blue" onClick={() => navigate('/job-matcher')}>
                    <div className="metric-header">
                        <span className="metric-label">Job Compatibility</span>
                        <div className="icon-bubble icon-bubble--blue">
                            <Target size={20} />
                        </div>
                    </div>
                    <div className="metric-value-row">
                        <span className="metric-value">
                            {jobMatchScore !== null ? `${jobMatchScore}%` : '—'}
                        </span>
                        <span className="metric-pill metric-pill--blue">
                            {jobMatchScore !== null ? (jobMatchScore >= 70 ? 'High Fit' : 'Skills Gap') : 'Analyze JD'}
                        </span>
                    </div>
                    <p className="metric-desc">Fit against target job qualifications</p>
                </div>

                {/* 4. Mock Interview Average */}
                <div className="card metric-card card-pastel-mint" onClick={() => navigate('/mock-interview')}>
                    <div className="metric-header">
                        <span className="metric-label">Mock Performance</span>
                        <div className="icon-bubble icon-bubble--mint">
                            <Award size={20} />
                        </div>
                    </div>
                    <div className="metric-value-row">
                        <span className="metric-value">
                            {mockAvg !== null && mockAvg > 0 ? `${mockAvg}%` : '—'}
                        </span>
                        <span className="metric-pill metric-pill--mint">
                            {stats?.mockPerformance?.completedCount || 0} Evaluated
                        </span>
                    </div>
                    <p className="metric-desc">Technical &amp; communication score</p>
                </div>
            </section>

            {/* Split Row: Progress & Quick Actions */}
            <section className="dashboard-split-row">
                {/* Learning Roadmap Progress */}
                <div className="card split-card progress-card">
                    <div className="card-top">
                        <div className="title-group">
                            <div className="badge badge--purple">
                                <Compass size={13} />
                                <span>Roadmap</span>
                            </div>
                            <h3>Learning &amp; Prep Progress</h3>
                        </div>
                        <button className="text-link-btn" onClick={() => navigate('/roadmap')}>
                            View Tasks <ArrowUpRight size={15} />
                        </button>
                    </div>

                    <div className="progress-content">
                        <div className="progress-circle-wrap">
                            <svg className="progress-ring" width="110" height="110">
                                <circle
                                    className="progress-ring__circle-bg"
                                    strokeWidth="8"
                                    fill="transparent"
                                    r="45"
                                    cx="55"
                                    cy="55"
                                />
                                <circle
                                    className="progress-ring__circle"
                                    strokeWidth="8"
                                    strokeDasharray={`${2 * Math.PI * 45} ${2 * Math.PI * 45}`}
                                    style={{
                                        strokeDashoffset: `${2 * Math.PI * 45 * (1 - learningProgress / 100)}`
                                    }}
                                    fill="transparent"
                                    r="45"
                                    cx="55"
                                    cy="55"
                                />
                            </svg>
                            <div className="circle-inner">
                                <span className="circle-percent">{learningProgress}%</span>
                                <span className="circle-label">Done</span>
                            </div>
                        </div>

                        <div className="progress-details">
                            <h4>Target: {targetJobRole}</h4>
                            <p>
                                Complete scheduled daily tasks and practice interview questions to increase your readiness score.
                            </p>
                            <div className="progress-bar-wrap">
                                <div className="progress-bar-fill" style={{ width: `${learningProgress}%` }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Priority Skills to Improve */}
                <div className="card split-card skills-card">
                    <div className="card-top">
                        <div className="title-group">
                            <div className="badge badge--coral">
                                <TrendingUp size={13} />
                                <span>Growth Areas</span>
                            </div>
                            <h3>Key Skills to Improve</h3>
                        </div>
                        <span className="count-tag">{skillsToImprove.length} Skills</span>
                    </div>

                    <p className="skills-sub">
                        Identified from your recent resume screenings and mock interview evaluations:
                    </p>

                    <div className="skills-chips">
                        {skillsToImprove.length === 0 ? (
                            <div className="empty-skills">
                                <CheckCircle2 size={24} className="check-icon" />
                                <p>Great job! No major skill deficiencies flagged yet. Keep practicing!</p>
                            </div>
                        ) : (
                            skillsToImprove.map((skill, index) => (
                                <div key={index} className="skill-chip">
                                    <span className="dot" />
                                    <span className="name">{skill}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* Quick Action Feature Launchers */}
            <section className="quick-actions-section">
                <div className="section-title-row">
                    <h3>Explore PrepAI Studios</h3>
                    <span>Instant access to career acceleration tools</span>
                </div>

                <div className="quick-actions-grid">
                    <div className="action-tile tile-pink" onClick={() => navigate('/resume-analyzer')}>
                        <div className="tile-icon">
                            <FileText size={24} />
                        </div>
                        <h4>AI Resume Analyzer</h4>
                        <p>Upload your PDF or Word resume for instant ATS score and bullet point rewrite.</p>
                        <span className="action-arrow">Scan Resume →</span>
                    </div>

                    <div className="action-tile tile-blue" onClick={() => navigate('/job-matcher')}>
                        <div className="tile-icon">
                            <Target size={24} />
                        </div>
                        <h4>Job Matcher</h4>
                        <p>Paste any job description to discover exact matched and missing qualifications.</p>
                        <span className="action-arrow">Compare Role →</span>
                    </div>

                    <div className="action-tile tile-purple" onClick={() => navigate('/interview-prep')}>
                        <div className="tile-icon">
                            <HelpCircle size={24} />
                        </div>
                        <h4>Interview Q&amp;A Prep</h4>
                        <p>Generate role-specific technical, behavioral, and HR questions with model answers.</p>
                        <span className="action-arrow">Practice Q&amp;A →</span>
                    </div>

                    <div className="action-tile tile-mint" onClick={() => navigate('/mock-interview')}>
                        <div className="tile-icon">
                            <Mic size={24} />
                        </div>
                        <h4>AI Mock Interview</h4>
                        <p>Simulate real interview rounds with question-by-question scoring and voice answers.</p>
                        <span className="action-arrow">Start Mock →</span>
                    </div>
                </div>
            </section>

            {/* Recent Activity Timeline */}
            <section className="card recent-activity-card">
                <div className="card-top">
                    <div className="title-group">
                        <div className="badge badge--blue">
                            <Clock size={13} />
                            <span>Recent History</span>
                        </div>
                        <h3>Your Preparation Activity</h3>
                    </div>
                    <button className="text-link-btn" onClick={() => navigate('/history')}>
                        View Full History <ArrowUpRight size={15} />
                    </button>
                </div>

                <div className="activity-list">
                    {recentActivities.length === 0 ? (
                        <div className="empty-activity">
                            <BarChart3 size={32} className="empty-icon" />
                            <h4>No activities recorded yet</h4>
                            <p>Upload a resume or generate an interview plan to see your live progress here.</p>
                            <button className="btn btn-primary" onClick={() => navigate('/interview-prep')}>
                                Create First Prep Dossier
                            </button>
                        </div>
                    ) : (
                        recentActivities.map((act) => (
                            <div key={act.id} className="activity-item" onClick={() => navigate(act.link)}>
                                <div className="activity-icon-bubble">
                                    {act.type === 'resume-analysis' && <FileText size={18} color="#FF6B81" />}
                                    {act.type === 'job-match' && <Target size={18} color="#35B8D5" />}
                                    {act.type === 'interview-prep' && <HelpCircle size={18} color="#7657E8" />}
                                    {act.type === 'mock-interview' && <Mic size={18} color="#10B981" />}
                                    {act.type === 'roadmap' && <Compass size={18} color="#8B5CF6" />}
                                </div>
                                <div className="activity-details">
                                    <span className="activity-title">{act.title}</span>
                                    <span className="activity-sub">{act.subtitle}</span>
                                </div>
                                <div className="activity-meta">
                                    {act.score !== undefined && act.score !== null && (
                                        <span className="activity-score-badge">
                                            {act.score}% Score
                                        </span>
                                    )}
                                    <span className="activity-date">
                                        {new Date(act.date).toLocaleDateString(undefined, {
                                            month: 'short',
                                            day: 'numeric'
                                        })}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </section>
        </div>
    );
};
