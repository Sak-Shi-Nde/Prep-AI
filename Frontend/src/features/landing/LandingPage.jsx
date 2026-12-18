import React from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../auth/hooks/useAuth';
import {
    Sparkles,
    ArrowRight,
    FileText,
    Target,
    HelpCircle,
    Mic,
    Compass,
    History,
    CheckCircle2,
    Award,
    Zap,
    Users,
    ShieldCheck
} from 'lucide-react';
import './LandingPage.scss';

export const LandingPage = () => {
    const { user, handleLogout } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="landing-page">
            <div className="ambient-blob-1" />
            <div className="ambient-blob-2" />

            {/* Navigation */}
            <header className="landing-nav">
                <div className="nav-inner">
                    <Link to="/" className="brand">
                        <div className="brand-icon">
                            <Sparkles size={20} />
                        </div>
                        <span className="brand-name">Prep<span>AI</span></span>
                    </Link>

                    <nav className="nav-links">
                        <a href="#features">Features</a>
                        <a href="#how-it-works">How It Works</a>
                        <a href="#benefits">Why PrepAI</a>
                    </nav>

                    <div className="nav-actions">
                        {user ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <Link to="/dashboard" className="signup-btn">
                                    Open Dashboard <ArrowRight size={16} />
                                </Link>
                                <button
                                    onClick={async () => { await handleLogout(); navigate('/login'); }}
                                    className="login-btn"
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
                                >
                                    Sign Out
                                </button>
                            </div>
                        ) : (
                            <>
                                <Link to="/login" className="login-btn">
                                    Sign In
                                </Link>
                                <Link to="/register" className="signup-btn">
                                    Get Started Free
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-pill">
                    <Sparkles size={15} />
                    The All-in-One Career Prep Platform for College Students
                </div>

                <h1>
                    Master Tech Interviews &amp; <br />
                    <span className="highlight-purple">Land Your Dream Job</span> with AI
                </h1>

                <p>
                    From ATS resume optimization and job description skill-gap matching to realistic turn-by-turn mock interviews and personalized day-by-day roadmaps.
                </p>

                <div className="hero-cta-group">
                    <Link to={user ? "/dashboard" : "/register"} className="btn-primary">
                        Start Preparing Free <ArrowRight size={18} />
                    </Link>
                    <a href="#features" className="btn-secondary">
                        Explore Features
                    </a>
                </div>

                {/* Trust Metrics */}
                <div className="trust-ribbon">
                    <div className="trust-item">
                        <span className="number">98%</span>
                        <span className="label">ATS Compatibility Scan</span>
                    </div>
                    <div className="trust-item">
                        <span className="number">10,000+</span>
                        <span className="label">Questions Synthesized</span>
                    </div>
                    <div className="trust-item">
                        <span className="number">3x</span>
                        <span className="label">Faster Preparation Speed</span>
                    </div>
                    <div className="trust-item">
                        <span className="number">100%</span>
                        <span className="label">Tailored to Your Resume</span>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="features-section">
                <div className="section-header">
                    <div className="badge">
                        <Zap size={14} />
                        Core Superpowers
                    </div>
                    <h2>Everything You Need to Get Hired</h2>
                    <p>Designed specifically for computer science and engineering students preparing for placements and internships.</p>
                </div>

                <div className="features-grid">
                    {/* Feature 1 */}
                    <div className="feature-card">
                        <div className="icon-box coral">
                            <FileText size={26} />
                        </div>
                        <h3>AI Resume Analyzer</h3>
                        <p>Upload PDF or DOCX resumes to extract technical skills, detect missing competencies, obtain real ATS scores, and generate high-impact bullet points.</p>
                    </div>

                    {/* Feature 2 */}
                    <div className="feature-card">
                        <div className="icon-box blue">
                            <Target size={26} />
                        </div>
                        <h3>Job Description Matcher</h3>
                        <p>Paste any job description to instantly map your background against required qualifications. Highlight matched, partial, and missing skills with tactical recommendations.</p>
                    </div>

                    {/* Feature 3 */}
                    <div className="feature-card">
                        <div className="icon-box amber">
                            <HelpCircle size={26} />
                        </div>
                        <h3>AI Interview Question Bank</h3>
                        <p>Generate personalized Technical, Behavioral, HR, Project, and Coding questions. Submit your own answers and receive immediate AI grading and critique.</p>
                    </div>

                    {/* Feature 4 */}
                    <div className="feature-card">
                        <div className="icon-box mint">
                            <Mic size={26} />
                        </div>
                        <h3>Interactive Mock Interview</h3>
                        <p>Simulate realistic interview rounds with speech-to-text voice input. Get question-by-question scoring across Technical Knowledge, Clarity, and Communication.</p>
                    </div>

                    {/* Feature 5 */}
                    <div className="feature-card">
                        <div className="icon-box purple">
                            <Compass size={26} />
                        </div>
                        <h3>Personalized Learning Roadmap</h3>
                        <p>Transform your skill gaps into day-by-day learning tasks with interactive completion checkboxes, weekly goals, and targeted practice problems.</p>
                    </div>

                    {/* Feature 6 */}
                    <div className="feature-card">
                        <div className="icon-box indigo">
                            <History size={26} />
                        </div>
                        <h3>Preparation History &amp; Records</h3>
                        <p>Save and revisit every resume analysis, job match, and mock interview performance report in your personal career preparation vault.</p>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section id="how-it-works" className="how-it-works-section">
                <div className="inner">
                    <div className="section-header">
                        <h2>How PrepAI Works</h2>
                        <p>Your streamlined 3-step path from college student to placed engineer.</p>
                    </div>

                    <div className="steps-grid">
                        <div className="step-card">
                            <div className="step-number">1</div>
                            <h3>Upload &amp; Align</h3>
                            <p>Upload your resume and paste your target job description. PrepAI extracts your skills and identifies exactly what interviewers are looking for.</p>
                        </div>

                        <div className="step-card">
                            <div className="step-number">2</div>
                            <h3>Prepare &amp; Practice</h3>
                            <p>Study personalized questions, follow custom day-wise roadmaps, and practice voice mock interviews with turn-by-turn AI feedback.</p>
                        </div>

                        <div className="step-card">
                            <div className="step-number">3</div>
                            <h3>Ace Your Interview</h3>
                            <p>Walk into your campus placements and technical interviews with confident answers, polished explanations, and a high-scoring ATS resume.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Banner */}
            <section className="cta-banner-section">
                <div className="banner-card">
                    <h2>Ready to Ace Your Next Tech Interview?</h2>
                    <p>Join students using PrepAI to prepare smarter, practice realistic mock interviews, and land top offers.</p>
                    <Link to={user ? "/dashboard" : "/register"} className="banner-btn">
                        Get Started for Free <ArrowRight size={18} />
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="landing-footer">
                <div className="footer-inner">
                    <div className="brand-block">
                        <div className="name">Prep<span>AI</span></div>
                        <div className="desc">AI Interview Strategy &amp; Career Preparation Platform</div>
                    </div>
                    <div className="footer-copy">
                        &copy; {new Date().getFullYear()} PrepAI. Built for college students &amp; aspiring engineers.
                    </div>
                </div>
            </footer>
        </div>
    );
};
