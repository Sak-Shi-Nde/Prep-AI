import React, { useState, useRef, useEffect } from 'react';
import "../style/home.scss";
import { useInterview } from '../hooks/useInterview.js';
import { useAuth } from '../../auth/hooks/useAuth.js';
import { useNavigate } from 'react-router';

const PRESET_ROLES = [
    {
        title: "Frontend Engineer (React)",
        desc: "Senior Frontend Engineer responsible for building responsive, accessible web applications with React 19, TypeScript, Vite, and Redux Toolkit. Experience with performance optimization, modern CSS/SCSS, WebSockets, and RESTful APIs required."
    },
    {
        title: "Full Stack (MERN)",
        desc: "Full Stack Developer proficient in MongoDB, Express.js, React, and Node.js. Requirements include designing scalable RESTful APIs, JWT authentication, state management, Docker, Git, and automated testing."
    },
    {
        title: "Backend Engineer (Node.js)",
        desc: "Backend Software Engineer to design microservices, manage MongoDB/PostgreSQL databases, implement caching with Redis, optimize query performance, and ensure secure authentication and API rate limiting."
    },
    {
        title: "AI / Python Engineer",
        desc: "AI Application Engineer with proficiency in Python, LangChain, Google Gemini/OpenAI APIs, Vector Databases, prompt engineering, and building agentic workflows with FastAPI backends."
    }
];

const GENERATION_STEPS = [
    "Reading and parsing resume details...",
    "Analyzing target job requirements...",
    "Synthesizing key technical & behavioral questions...",
    "Identifying critical skill gaps and severity...",
    "Formulating personalized day-by-day roadmap..."
];

const Home = () => {
    const { loading, generateReport, reports } = useInterview();
    const { user, handleLogout } = useAuth();

    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("");
    const [selectedFileName, setSelectedFileName] = useState("");
    const [selectedFileSize, setSelectedFileSize] = useState("");
    const [isDragOver, setIsDragOver] = useState(false);
    const [error, setError] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [loadingStepIndex, setLoadingStepIndex] = useState(0);

    const resumeInputRef = useRef();
    const navigate = useNavigate();

    // Rotate loading step messages for engaging feedback
    useEffect(() => {
        let interval;
        if (isGenerating) {
            interval = setInterval(() => {
                setLoadingStepIndex(prev => (prev + 1) % GENERATION_STEPS.length);
            }, 4500);
        } else {
            setLoadingStepIndex(0);
        }
        return () => clearInterval(interval);
    }, [isGenerating]);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFileName(file.name);
            setSelectedFileSize((file.size / (1024 * 1024)).toFixed(2) + " MB");
        } else {
            setSelectedFileName("");
            setSelectedFileSize("");
        }
    };

    const handleClearFile = (e) => {
        e.stopPropagation();
        e.preventDefault();
        setSelectedFileName("");
        setSelectedFileSize("");
        if (resumeInputRef.current) {
            resumeInputRef.current.value = "";
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type === "application/pdf") {
            if (resumeInputRef.current) {
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(file);
                resumeInputRef.current.files = dataTransfer.files;
            }
            setSelectedFileName(file.name);
            setSelectedFileSize((file.size / (1024 * 1024)).toFixed(2) + " MB");
        } else if (file) {
            setError("Please upload a PDF document (.pdf)");
        }
    };

    const handleSelectPreset = (presetDesc) => {
        setJobDescription(presetDesc);
    };

    const handleGenerateReport = async () => {
        setError("");

        if (!jobDescription.trim()) {
            setError("Target Job Description is required.");
            return;
        }

        const resumeFile = resumeInputRef.current?.files?.[0];
        if (!resumeFile && !selfDescription.trim()) {
            setError("Please provide either a Resume PDF or a Quick Self-Description.");
            return;
        }

        setIsGenerating(true);
        try {
            const report = await generateReport({
                jobDescription: jobDescription.trim(),
                selfDescription: selfDescription.trim(),
                resumeFile
            });

            if (report && report._id) {
                navigate(`/interview/${report._id}`);
            } else {
                setError("Failed to create interview plan. Please try again.");
            }
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Failed to generate interview plan.");
        } finally {
            setIsGenerating(false);
        }
    };

    if (loading && !isGenerating && (!reports || reports.length === 0)) {
        return (
            <main className='home-page' style={{ justifyContent: 'center' }}>
                <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                    <div className="spinner" style={{ width: 36, height: 36, border: '3px solid rgba(255,45,120,0.2)', borderTopColor: '#ff2d78', borderRadius: '50%', margin: '0 auto 1.25rem' }} />
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#f1f5f9' }}>Loading your dashboard...</h2>
                </div>
            </main>
        );
    }

    const userInitial = user?.username ? user.username.charAt(0).toUpperCase() : 'U';

    return (
        <div className='home-page'>
            {/* Top Navigation Bar */}
            <header className='top-navbar'>
                <div className='nav-brand'>
                    <div className='brand-icon'>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
                        </svg>
                    </div>
                    <div className='brand-name'>
                        Prep<span>AI</span>
                    </div>
                    <span className='brand-badge'>PRO STUDIO</span>
                </div>

                <div className='nav-actions'>
                    <div className='user-pill'>
                        <span className='user-avatar'>{userInitial}</span>
                        <span>{user?.username || 'Candidate'}</span>
                    </div>
                    <button onClick={handleLogout} className='logout-btn' title="Sign out of account">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                            <polyline points="16 17 21 12 16 7"/>
                            <line x1="21" y1="12" x2="9" y2="12"/>
                        </svg>
                        Logout
                    </button>
                </div>
            </header>

            {/* Page Hero */}
            <section className='page-header'>
                <div className='hero-badge'>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
                    </svg>
                    Intelligent Interview Preparation & ATS Resume Engine
                </div>
                <h1>
                    Ace Your Next <span className='highlight'>Technical Interview</span>
                </h1>
                <p>
                    Provide your target job requirements and candidate profile to get an instant match score, tailored questions with model answers, and an ATS-optimized resume.
                </p>
            </section>

            {/* Quick Preset Roles */}
            <div className='preset-section'>
                <span className='preset-label'>💡 Quick Demo Presets (Click to autofill):</span>
                <div className='preset-pills'>
                    {PRESET_ROLES.map((role, idx) => (
                        <button
                            key={idx}
                            type='button'
                            className='preset-pill'
                            onClick={() => handleSelectPreset(role.desc)}
                        >
                            <span>+</span>
                            {role.title}
                        </button>
                    ))}
                </div>
            </div>

            {/* Error Notification */}
            {error && (
                <div style={{
                    width: '100%',
                    maxWidth: '1080px',
                    color: '#fca5a5',
                    backgroundColor: 'rgba(239, 68, 68, 0.12)',
                    padding: '1rem 1.25rem',
                    borderRadius: '0.75rem',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    fontSize: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{error}</span>
                </div>
            )}

            {/* Main Interactive Card */}
            <div className='interview-card'>
                <div className='interview-card__body'>

                    {/* Left Panel - Job Description */}
                    <div className='panel panel--left'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                </svg>
                            </span>
                            <h2>Target Job Description</h2>
                            <span className='badge badge--required'>Required</span>
                        </div>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            className='panel__textarea'
                            placeholder={`Paste the full job specification here...\n\nExample:\n• Senior Frontend Engineer at Google\n• Requirements: React, TypeScript, Redux, large-scale system design\n• Responsibilities: Lead architectural initiatives, mentor engineers...`}
                            maxLength={5000}
                        />
                        <div className='char-counter'>{jobDescription.length} / 5000 chars</div>
                    </div>

                    {/* Vertical Divider */}
                    <div className='panel-divider' />

                    {/* Right Panel - Profile */}
                    <div className='panel panel--right'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </span>
                            <h2>Your Candidate Profile</h2>
                        </div>

                        {/* Upload Resume */}
                        <div className='upload-section'>
                            <div className='section-label'>
                                <span>Upload Existing Resume</span>
                                <span className='badge badge--best'>Best Accuracy</span>
                            </div>
                            <label
                                className={`dropzone ${isDragOver ? 'dropzone--active' : ''}`}
                                htmlFor='resume'
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >
                                <div className='dropzone__icon'>
                                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="16 16 12 12 8 16" />
                                        <line x1="12" y1="12" x2="12" y2="21" />
                                        <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                    </svg>
                                </div>

                                {selectedFileName ? (
                                    <div className='file-badge'>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        <span>{selectedFileName} ({selectedFileSize})</span>
                                        <button
                                            type="button"
                                            onClick={handleClearFile}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: '#f87171',
                                                cursor: 'pointer',
                                                marginLeft: '0.4rem',
                                                fontWeight: 800,
                                                fontSize: '1rem',
                                                lineHeight: 1
                                            }}
                                            title="Remove file"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <p className='dropzone__title'>Click to browse or drag &amp; drop</p>
                                        <p className='dropzone__subtitle'>PDF Document (Up to 3MB)</p>
                                    </>
                                )}

                                <input
                                    ref={resumeInputRef}
                                    hidden
                                    type='file'
                                    id='resume'
                                    name='resume'
                                    accept='.pdf'
                                    onChange={handleFileChange}
                                />
                            </label>
                        </div>

                        {/* OR Divider */}
                        <div className='or-divider'><span>OR</span></div>

                        {/* Quick Self-Description */}
                        <div className='self-description'>
                            <label className='section-label' htmlFor='selfDescription'>
                                Quick Self-Description
                            </label>
                            <textarea
                                value={selfDescription}
                                onChange={(e) => setSelfDescription(e.target.value)}
                                id='selfDescription'
                                name='selfDescription'
                                className='panel__textarea panel__textarea--short'
                                placeholder="E.g., 3 years experience building React/Node.js web apps, proficient in TypeScript, MongoDB, and Tailwind CSS. Looking for Senior roles..."
                            />
                        </div>

                        {/* Info Callout */}
                        <div className='info-box'>
                            <span className='info-box__icon'>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" stroke="#080b11" strokeWidth="2" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" stroke="#080b11" strokeWidth="2" />
                                </svg>
                            </span>
                            <p>
                                Provide either a <strong>Resume PDF</strong> or <strong>Self Description</strong> along with the Target Job Description to synthesize your report.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card Action Footer */}
                <div className='interview-card__footer'>
                    <div className='footer-info'>
                        {isGenerating ? (
                            <>
                                <span className='spinner' style={{ width: 14, height: 14, border: '2px solid rgba(255,45,120,0.3)', borderTopColor: '#ff2d78', borderRadius: '50%' }} />
                                <span style={{ color: '#ff478b', fontWeight: 600 }}>{GENERATION_STEPS[loadingStepIndex]}</span>
                            </>
                        ) : (
                            <>
                                <span className='live-dot' />
                                <span>AI Evaluation Engine Ready • Fast processing (~20s)</span>
                            </>
                        )}
                    </div>

                    <button
                        disabled={isGenerating}
                        onClick={handleGenerateReport}
                        className='generate-btn'
                        style={{ opacity: isGenerating ? 0.75 : 1, cursor: isGenerating ? 'not-allowed' : 'pointer' }}
                    >
                        {isGenerating ? (
                            <>
                                <span className='spinner' style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%' }} />
                                Synthesizing Strategy...
                            </>
                        ) : (
                            <>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
                                </svg>
                                Generate My Interview Strategy
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Recent Reports Section */}
            {reports && reports.length > 0 && (
                <section className='recent-reports'>
                    <div className='section-header'>
                        <h2>Your Previous Interview Plans</h2>
                        <span className='report-count-badge'>{reports.length} generated</span>
                    </div>

                    <div className='reports-grid'>
                        {reports.map(rep => {
                            const score = rep.matchScore ?? 0;
                            const scoreClass = score >= 80 ? 'score-badge--high' : score >= 60 ? 'score-badge--mid' : 'score-badge--low';

                            return (
                                <div
                                    key={rep._id}
                                    className='report-card'
                                    onClick={() => navigate(`/interview/${rep._id}`)}
                                >
                                    <div className='report-top'>
                                        <h3>{rep.title || 'Untitled Target Role'}</h3>
                                        <span className={`score-badge ${scoreClass}`}>
                                            {score}% Match
                                        </span>
                                    </div>
                                    <div className='report-bottom'>
                                        <span className='report-meta'>
                                            {new Date(rep.createdAt).toLocaleDateString(undefined, {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric'
                                            })}
                                        </span>
                                        <span className='view-link'>
                                            View Strategy
                                            <span className='view-arrow'>→</span>
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Page Footer */}
            <footer className='page-footer'>
                <a href='#'>Privacy Policy</a>
                <span style={{ color: '#2a3348' }}>•</span>
                <a href='#'>Terms of Service</a>
                <span style={{ color: '#2a3348' }}>•</span>
                <a href='#'>Documentation &amp; API</a>
            </footer>
        </div>
    );
};

export default Home;
