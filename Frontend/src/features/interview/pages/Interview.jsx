import React, { useState, useEffect } from 'react';
import '../style/interview.scss';
import { useInterview } from '../hooks/useInterview.js';
import { useNavigate, useParams } from 'react-router';

const NAV_ITEMS = [
    {
        id: 'technical',
        label: 'Technical Questions',
        icon: (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
            </svg>
        )
    },
    {
        id: 'behavioral',
        label: 'Behavioral Questions',
        icon: (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
        )
    },
    {
        id: 'roadmap',
        label: 'Preparation Roadmap',
        icon: (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
            </svg>
        )
    },
];

// ── Question Card Component ───────────────────────────────────────────────────
const QuestionCard = ({ item, index, defaultOpen = false }) => {
    const [open, setOpen] = useState(defaultOpen);

    useEffect(() => {
        setOpen(defaultOpen);
    }, [defaultOpen]);

    return (
        <div className='q-card'>
            <div className='q-card__header' onClick={() => setOpen(o => !o)}>
                <span className='q-card__index'>Q{index + 1}</span>
                <p className='q-card__question'>{item.question}</p>
                <span className={`q-card__chevron ${open ? 'q-card__chevron--open' : ''}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </span>
            </div>
            {open && (
                <div className='q-card__body'>
                    <div className='q-card__section q-card__section--intention'>
                        <span className='q-card__tag'>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <circle cx="12" cy="12" r="10"/>
                                <circle cx="12" cy="12" r="3"/>
                            </svg>
                            Interviewer's Intention &amp; Evaluation Criteria
                        </span>
                        <p>{item.intention}</p>
                    </div>

                    <div className='q-card__section q-card__section--answer'>
                        <span className='q-card__tag'>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <polyline points="20 6 9 17 4 12"/>
                            </svg>
                            Recommended Model Answer &amp; Key Points
                        </span>
                        <p>{item.answer}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

// ── Roadmap Day Component with Checkable Tasks ────────────────────────────────
const RoadMapDay = ({ day }) => {
    const [completedTasks, setCompletedTasks] = useState({});

    const toggleTask = (index) => {
        setCompletedTasks(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    return (
        <div className='roadmap-day'>
            <div className='roadmap-day__header'>
                <span className='roadmap-day__badge'>Day {day.day}</span>
                <h3 className='roadmap-day__focus'>{day.focus}</h3>
            </div>
            <ul className='roadmap-day__tasks'>
                {(day.tasks || []).map((task, i) => {
                    const isDone = !!completedTasks[i];
                    return (
                        <li
                            key={i}
                            className={isDone ? 'task--completed' : ''}
                            onClick={() => toggleTask(i)}
                            title="Click to mark complete"
                        >
                            <span className={`task-checkbox ${isDone ? 'task-checkbox--checked' : ''}`}>
                                {isDone && (
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                        <polyline points="20 6 9 17 4 12"/>
                                    </svg>
                                )}
                            </span>
                            <span>{task}</span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

// ── Circular Score Gauge Component ───────────────────────────────────────────
const CircularGauge = ({ score }) => {
    const radius = 46;
    const strokeWidth = 8;
    const normalizedRadius = radius - strokeWidth / 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (Math.min(Math.max(score, 0), 100) / 100) * circumference;

    const scoreClass = score >= 80 ? 'gauge-progress--high' : score >= 60 ? 'gauge-progress--mid' : 'gauge-progress--low';

    return (
        <div className="gauge-container">
            <svg height={radius * 2} width={radius * 2}>
                <circle
                    className="gauge-bg"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
                <circle
                    className={`gauge-progress ${scoreClass}`}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${circumference} ${circumference}`}
                    style={{ strokeDashoffset }}
                    fill="transparent"
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
            </svg>
            <div className="gauge-center">
                <span className="gauge-score">{score}</span>
                <span className="gauge-pct">/ 100</span>
            </div>
        </div>
    );
};

// ── Main Interview Component ──────────────────────────────────────────────────
const Interview = () => {
    const [activeNav, setActiveNav] = useState('technical');
    const [searchQuery, setSearchQuery] = useState('');
    const [expandAll, setExpandAll] = useState(false);
    const [downloadError, setDownloadError] = useState("");

    const { report, getReportById, loading, downloadingPdf, getResumePdf } = useInterview();
    const { interviewId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        if (interviewId && (!report || report._id !== interviewId)) {
            getReportById(interviewId);
        }
    }, [interviewId]);

    const handleDownloadPdf = async () => {
        setDownloadError("");
        try {
            await getResumePdf(interviewId);
        } catch (err) {
            setDownloadError(err.response?.data?.message || err.message || "Failed to download resume PDF.");
        }
    };

    if (loading && !report) {
        return (
            <main className='interview-page' style={{ alignItems: 'center' }}>
                <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                    <div className="spinner" style={{ width: 40, height: 40, border: '3px solid rgba(255,45,120,0.2)', borderTopColor: '#ff2d78', borderRadius: '50%', margin: '0 auto 1.25rem' }} />
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#f1f5f9' }}>Assembling your personalized interview plan...</h2>
                </div>
            </main>
        );
    }

    if (!report) {
        return (
            <main className='interview-page' style={{ alignItems: 'center' }}>
                <div style={{ textAlign: 'center', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                    <h2>Interview plan not found</h2>
                    <button onClick={() => navigate('/')} className='button primary-button'>
                        Back to Dashboard
                    </button>
                </div>
            </main>
        );
    }

    const matchScore = report.matchScore ?? 0;
    const scoreBadgeClass = matchScore >= 80 ? 'match-score-widget__badge--high' : matchScore >= 60 ? 'match-score-widget__badge--mid' : 'match-score-widget__badge--low';
    const scoreLabel = matchScore >= 80 ? 'Exceptional Match' : matchScore >= 60 ? 'Good Potential' : 'Needs Preparation';

    const technicalQuestions = report.technicalQuestions || [];
    const behavioralQuestions = report.behavioralQuestions || [];
    const preparationPlan = report.preparationPlan || [];
    const skillGaps = report.skillGaps || [];

    // Filter questions based on search query
    const filteredTech = technicalQuestions.filter(q =>
        q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.intention.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredBehavioral = behavioralQuestions.filter(q =>
        q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.intention.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className='interview-page'>
            <div className='interview-layout'>

                {/* ── Left Sidebar Navigation ── */}
                <nav className='interview-nav'>
                    <div className="nav-header">
                        <button onClick={() => navigate('/')} className='back-btn'>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="19" y1="12" x2="5" y2="12" />
                                <polyline points="12 19 5 12 12 5" />
                            </svg>
                            Back to Plans
                        </button>

                        <p className='interview-nav__label'>Strategy Sections</p>
                        <div className="nav-items-list">
                            {NAV_ITEMS.map(item => {
                                const count = item.id === 'technical' ? technicalQuestions.length
                                    : item.id === 'behavioral' ? behavioralQuestions.length
                                    : preparationPlan.length;

                                return (
                                    <button
                                        key={item.id}
                                        className={`interview-nav__item ${activeNav === item.id ? 'interview-nav__item--active' : ''}`}
                                        onClick={() => { setActiveNav(item.id); setSearchQuery(''); }}
                                    >
                                        <span className="item-left">
                                            {item.icon}
                                            {item.label}
                                        </span>
                                        <span className="item-count">{count}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Download Resume Box */}
                    <div className="download-box">
                        {downloadError && (
                            <div style={{ color: '#f87171', fontSize: '0.75rem', lineHeight: 1.4 }}>
                                {downloadError}
                            </div>
                        )}
                        <button
                            disabled={downloadingPdf}
                            onClick={handleDownloadPdf}
                            className='button primary-button'
                            style={{ width: '100%', opacity: downloadingPdf ? 0.75 : 1, cursor: downloadingPdf ? 'not-allowed' : 'pointer' }}
                        >
                            {downloadingPdf ? (
                                <>
                                    <span className="spinner" style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%' }} />
                                    Compiling PDF...
                                </>
                            ) : (
                                <>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                        <polyline points="7 10 12 15 17 10" />
                                        <line x1="12" y1="15" x2="12" y2="3" />
                                    </svg>
                                    Download ATS Resume
                                </>
                            )}
                        </button>
                        <p className="download-tip">
                            AI synthesizes an ATS-friendly A4 PDF resume tailored specifically to this job description.
                        </p>
                    </div>
                </nav>

                <div className='interview-divider' />

                {/* ── Center Content Panel ── */}
                <main className='interview-content'>
                    {/* Role Title Banner */}
                    <div className='role-title-banner'>
                        <div className='role-info'>
                            <span className='role-badge'>Personalized Interview Dossier</span>
                            <h1>{report.title || 'Target Job Role'}</h1>
                        </div>
                    </div>

                    {/* Technical Questions Tab */}
                    {activeNav === 'technical' && (
                        <section>
                            <div className='content-header'>
                                <div className="header-left">
                                    <h2>Technical Questions</h2>
                                    <span className="item-count" style={{ padding: '0.2rem 0.6rem', background: 'rgba(255,255,255,0.06)', borderRadius: '2rem', fontSize: '0.8rem', color: '#94a3b8' }}>
                                        {filteredTech.length} of {technicalQuestions.length}
                                    </span>
                                </div>
                                <div className="header-controls">
                                    <div className="search-box">
                                        <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <circle cx="11" cy="11" r="8"/>
                                            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                        </svg>
                                        <input
                                            type="text"
                                            placeholder="Search questions..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        className="toggle-all-btn"
                                        onClick={() => setExpandAll(prev => !prev)}
                                    >
                                        {expandAll ? 'Collapse All' : 'Expand All'}
                                    </button>
                                </div>
                            </div>

                            <div className='q-list'>
                                {filteredTech.length === 0 ? (
                                    <p style={{ color: '#64748b', textAlign: 'center', padding: '2rem 0' }}>
                                        No questions match your search.
                                    </p>
                                ) : (
                                    filteredTech.map((q, i) => (
                                        <QuestionCard key={i} item={q} index={i} defaultOpen={expandAll} />
                                    ))
                                )}
                            </div>
                        </section>
                    )}

                    {/* Behavioral Questions Tab */}
                    {activeNav === 'behavioral' && (
                        <section>
                            <div className='content-header'>
                                <div className="header-left">
                                    <h2>Behavioral Questions</h2>
                                    <span className="item-count" style={{ padding: '0.2rem 0.6rem', background: 'rgba(255,255,255,0.06)', borderRadius: '2rem', fontSize: '0.8rem', color: '#94a3b8' }}>
                                        {filteredBehavioral.length} of {behavioralQuestions.length}
                                    </span>
                                </div>
                                <div className="header-controls">
                                    <div className="search-box">
                                        <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <circle cx="11" cy="11" r="8"/>
                                            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                                        </svg>
                                        <input
                                            type="text"
                                            placeholder="Search questions..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        className="toggle-all-btn"
                                        onClick={() => setExpandAll(prev => !prev)}
                                    >
                                        {expandAll ? 'Collapse All' : 'Expand All'}
                                    </button>
                                </div>
                            </div>

                            <div className='q-list'>
                                {filteredBehavioral.length === 0 ? (
                                    <p style={{ color: '#64748b', textAlign: 'center', padding: '2rem 0' }}>
                                        No behavioral questions match your search.
                                    </p>
                                ) : (
                                    filteredBehavioral.map((q, i) => (
                                        <QuestionCard key={i} item={q} index={i} defaultOpen={expandAll} />
                                    ))
                                )}
                            </div>
                        </section>
                    )}

                    {/* Roadmap Tab */}
                    {activeNav === 'roadmap' && (
                        <section>
                            <div className='content-header'>
                                <div className="header-left">
                                    <h2>Preparation Roadmap</h2>
                                    <span className="item-count" style={{ padding: '0.2rem 0.6rem', background: 'rgba(255,255,255,0.06)', borderRadius: '2rem', fontSize: '0.8rem', color: '#94a3b8' }}>
                                        {preparationPlan.length} Day Plan
                                    </span>
                                </div>
                                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                    Tip: Click tasks to mark them complete
                                </span>
                            </div>

                            <div className='roadmap-list'>
                                {preparationPlan.length === 0 ? (
                                    <p style={{ color: '#64748b', paddingLeft: '3.5rem' }}>No preparation plan available.</p>
                                ) : (
                                    preparationPlan.map((day) => (
                                        <RoadMapDay key={day.day} day={day} />
                                    ))
                                )}
                            </div>
                        </section>
                    )}
                </main>

                <div className='interview-divider' />

                {/* ── Right Sidebar Metrics ── */}
                <aside className='interview-sidebar'>

                    {/* Match Score Gauge */}
                    <div className='match-score-widget'>
                        <span className='match-score-widget__label'>Profile Match Rating</span>
                        <CircularGauge score={matchScore} />
                        <span className={`match-score-widget__badge ${scoreBadgeClass}`}>
                            {scoreLabel}
                        </span>
                    </div>

                    <div className='sidebar-divider' />

                    {/* Skill Gaps Breakdown */}
                    <div className='skill-gaps'>
                        <p className='skill-gaps__label'>Identified Skill Gaps</p>
                        <div className='skill-gaps__list'>
                            {skillGaps.length === 0 ? (
                                <p style={{ color: '#64748b', fontSize: '0.825rem' }}>
                                    No significant skill gaps detected! Your profile strongly matches this role.
                                </p>
                            ) : (
                                skillGaps.map((gap, i) => {
                                    const severity = gap.severity?.toLowerCase() || 'medium';
                                    return (
                                        <div key={i} className={`skill-tag skill-tag--${severity}`}>
                                            <span>{gap.skill}</span>
                                            <span className='severity-pill'>{severity}</span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                </aside>
            </div>
        </div>
    );
};

export default Interview;
