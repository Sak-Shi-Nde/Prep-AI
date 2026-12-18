import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { mockApi } from '../../services/api';
import { useAuth } from '../auth/hooks/useAuth';
import {
    Mic,
    Sparkles,
    Play,
    Award,
    Calendar,
    ChevronRight,
    Loader2
} from 'lucide-react';
import './MockInterview.scss';

const POPULAR_ROLES = [
    'Frontend Developer (React)',
    'Backend Developer (Node.js)',
    'Full Stack Engineer (MERN)',
    'AI / ML Engineer',
    'Java Software Developer',
    'Python Developer',
    'Data Analyst'
];

export const MockInterview = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [roleTitle, setRoleTitle] = useState(user?.targetJobRole || 'Full Stack Engineer (MERN)');
    const [interviewType, setInterviewType] = useState('Mixed');
    const [difficulty, setDifficulty] = useState('Junior');
    const [questionCount, setQuestionCount] = useState(5);
    const [starting, setStarting] = useState(false);
    const [error, setError] = useState('');
    const [pastSessions, setPastSessions] = useState([]);

    useEffect(() => {
        if (user?.targetJobRole) {
            setRoleTitle(user.targetJobRole);
        }
    }, [user]);

    useEffect(() => {
        fetchPastSessions();
    }, []);

    const fetchPastSessions = async () => {
        try {
            const res = await mockApi.getSessions();
            const list = res?.sessions || res?.data || (Array.isArray(res) ? res : []);
            setPastSessions(list);
        } catch (err) {
            console.error('Error fetching mock sessions:', err);
        }
    };

    const handleStartInterview = async (e) => {
        e.preventDefault();
        const role = (roleTitle || user?.targetJobRole || '').trim();
        if (!role) {
            setError('Please provide a target job role.');
            return;
        }

        setError('');
        setStarting(true);

        try {
            const res = await mockApi.start({
                jobRole: role,
                roleTitle: role,
                interviewType,
                difficulty,
                count: Number(questionCount),
                questionCount: Number(questionCount)
            });

            const sessionId = res?.sessionId || res?.session?._id || res?.data?._id || res?.data?.sessionId || res?._id;

            if (sessionId) {
                navigate(`/mock-interview/${sessionId}`);
            } else {
                setError(res?.message || 'Failed to start mock session.');
            }
        } catch (err) {
            console.error('Start mock error:', err);
            setError(err.response?.data?.message || err.message || 'Error occurred starting mock interview.');
        } finally {
            setStarting(false);
        }
    };

    return (
        <div className="mock-interview-view">
            {/* Header */}
            <div className="view-header">
                <div>
                    <div className="header-badge">
                        <Mic size={14} />
                        Interactive AI Interviewer
                    </div>
                    <h1>AI Mock Interview Simulation</h1>
                    <p>Practice realistic, turn-by-turn interview rounds with instant feedback on clarity, technical depth, and communication skills.</p>
                </div>
            </div>

            {/* Setup Card */}
            <div className="setup-card">
                <form onSubmit={handleStartInterview} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="form-group">
                        <label htmlFor="role">Target Job Role</label>
                        <input
                            id="role"
                            type="text"
                            placeholder="e.g. Frontend Developer, Backend Engineer, Java Specialist"
                            value={roleTitle}
                            onChange={(e) => setRoleTitle(e.target.value)}
                        />
                        <div className="role-pills">
                            {POPULAR_ROLES.map((r, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    className={`pill ${roleTitle === r ? 'active' : ''}`}
                                    onClick={() => setRoleTitle(r)}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="type">Interview Type</label>
                            <select
                                id="type"
                                value={interviewType}
                                onChange={(e) => setInterviewType(e.target.value)}
                            >
                                <option value="Technical">Technical Round (Coding &amp; System Concepts)</option>
                                <option value="HR">HR &amp; Behavioral Round</option>
                                <option value="Mixed">Mixed Comprehensive (Technical + HR)</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="difficulty">Difficulty Level</label>
                            <select
                                id="difficulty"
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                            >
                                <option value="Junior">Junior / College Graduate (Fundamentals &amp; Projects)</option>
                                <option value="Mid">Mid-Level (Practical architecture &amp; problem-solving)</option>
                                <option value="Senior">Senior (System design &amp; deep edge-cases)</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="qCount">Number of Questions</label>
                            <select
                                id="qCount"
                                value={questionCount}
                                onChange={(e) => setQuestionCount(e.target.value)}
                            >
                                <option value={3}>3 Questions (Quick 5-min drill)</option>
                                <option value={5}>5 Questions (Standard round)</option>
                                <option value={8}>8 Questions (In-depth practice)</option>
                            </select>
                        </div>
                    </div>

                    {error && (
                        <div style={{ color: '#DC2626', background: '#FFF0F3', padding: '0.75rem 1rem', borderRadius: '0.75rem', fontSize: '0.875rem' }}>
                            {error}
                        </div>
                    )}

                    <button type="submit" className="start-btn" disabled={starting}>
                        {starting ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Synthesizing Interview Questions...
                            </>
                        ) : (
                            <>
                                <Play size={18} />
                                Start Interactive Mock Session
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* Past Sessions List */}
            {pastSessions.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#25243A' }}>
                        Past Mock Interview Sessions ({pastSessions.length})
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
                        {pastSessions.map((session) => (
                            <div
                                key={session._id}
                                onClick={() => navigate(`/mock-interview/${session._id}`)}
                                style={{
                                    background: '#FFFFFF',
                                    border: '1px solid rgba(16, 185, 129, 0.2)',
                                    borderRadius: '1rem',
                                    padding: '1.25rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                    <div style={{ fontWeight: 700, color: '#25243A', fontSize: '0.95rem' }}>
                                        {session.jobRole || session.roleTitle}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#6E6D8A' }}>
                                        <span>{session.interviewType}</span>
                                        <span>•</span>
                                        <span>{session.status === 'Completed' || session.status === 'completed' ? 'Completed' : 'In Progress'}</span>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    {session.finalReport?.overallScore ? (
                                        <div style={{ background: '#E6F9F3', color: '#10B981', fontWeight: 800, padding: '0.3rem 0.65rem', borderRadius: '0.5rem', fontSize: '0.85rem' }}>
                                            {session.finalReport.overallScore}%
                                        </div>
                                    ) : null}
                                    <ChevronRight size={18} color="#10B981" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
