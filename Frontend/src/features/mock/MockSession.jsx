import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { mockApi } from '../../services/api';
import {
    Mic,
    MicOff,
    Send,
    ArrowRight,
    Award,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Sparkles,
    Check,
    TrendingUp
} from 'lucide-react';
import './MockInterview.scss';

export const MockSession = () => {
    const { sessionId } = useParams();
    const navigate = useNavigate();

    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
    const [currentAnswer, setCurrentAnswer] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [completing, setCompleting] = useState(false);
    const [error, setError] = useState('');
    const [isListening, setIsListening] = useState(false);

    const recognitionRef = useRef(null);

    useEffect(() => {
        fetchSession();

        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognizer = new SpeechRecognition();
            recognizer.continuous = true;
            recognizer.interimResults = false; // Only finalize full words to prevent word duplication
            recognizer.lang = 'en-US';

            recognizer.onresult = (event) => {
                let finalChunk = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalChunk += event.results[i][0].transcript;
                    }
                }
                const trimmed = finalChunk.trim();
                if (trimmed) {
                    setCurrentAnswer(prev => {
                        const base = (prev || '').trim();
                        return base ? `${base} ${trimmed}` : trimmed;
                    });
                }
            };

            recognizer.onerror = (e) => {
                console.warn('Speech recognition error:', e);
                setIsListening(false);
            };

            recognizer.onend = () => {
                setIsListening(false);
            };

            recognitionRef.current = recognizer;
        }

        return () => {
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch (e) {}
            }
        };
    }, [sessionId]);

    const fetchSession = async () => {
        try {
            setLoading(true);
            const res = await mockApi.getSessionById(sessionId);
            const sessionData = res?.session || res?.data || res;
            if (sessionData && (sessionData._id || sessionData.questions)) {
                setSession(sessionData);
                const qIdx = Math.min(
                    Number(sessionData.currentQuestionIndex) || 0,
                    Math.max(0, (sessionData.questions?.length || 1) - 1)
                );
                setActiveQuestionIndex(qIdx);
            } else {
                setError(res?.message || 'Session not found.');
            }
        } catch (err) {
            console.error('Fetch session error:', err);
            setError('Failed to load mock interview session.');
        } finally {
            setLoading(false);
        }
    };

    const toggleListening = () => {
        if (!recognitionRef.current) {
            alert('Voice input is not supported in this browser. Please use Google Chrome or type your answer.');
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (err) {
                console.error('Failed to start speech recognition:', err);
            }
        }
    };

    const handleSubmitAnswer = async () => {
        if (!currentAnswer.trim()) {
            alert('Please speak or type your answer before submitting.');
            return;
        }

        if (isListening && recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
        }

        setSubmitting(true);
        setError('');

        try {
            const res = await mockApi.submitAnswer({
                sessionId,
                questionIndex: activeQuestionIndex,
                studentAnswer: currentAnswer.trim(),
                userAnswer: currentAnswer.trim(),
                answer: currentAnswer.trim()
            });

            const updatedSession = res?.session || res?.data;
            if (updatedSession) {
                setSession(updatedSession);
                setCurrentAnswer('');
            } else if (res?.evaluation) {
                await fetchSession();
                setCurrentAnswer('');
            } else {
                setError(res?.message || 'Failed to evaluate answer.');
            }
        } catch (err) {
            console.error('Submit answer error:', err);
            setError(err.response?.data?.message || 'Error submitting answer.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleNextQuestion = () => {
        const total = session?.questions?.length || 0;
        if (activeQuestionIndex < total - 1) {
            const nextIdx = activeQuestionIndex + 1;
            setActiveQuestionIndex(nextIdx);
            setCurrentAnswer(session?.questions?.[nextIdx]?.studentAnswer || '');
        }
    };

    const handleSelectQuestion = (idx) => {
        setActiveQuestionIndex(idx);
        setCurrentAnswer(session?.questions?.[idx]?.studentAnswer || '');
    };

    const handleCompleteSession = async () => {
        setCompleting(true);
        try {
            const res = await mockApi.complete({ sessionId });
            const completed = res?.session || res?.data;
            if (completed) {
                setSession(completed);
            } else {
                await fetchSession();
            }
        } catch (err) {
            console.error('Complete session error:', err);
            alert('Error generating final report.');
        } finally {
            setCompleting(false);
        }
    };

    if (loading) {
        return (
            <div className="mock-interview-view">
                <div className="loading-card" style={{ background: '#FFFFFF', padding: '3rem', borderRadius: '1.5rem', textAlign: 'center' }}>
                    <Loader2 size={48} className="animate-spin" style={{ color: '#10B981', margin: '0 auto 1rem' }} />
                    <h3>Loading Mock Interview Session...</h3>
                </div>
            </div>
        );
    }

    if (error || !session) {
        return (
            <div className="mock-interview-view">
                <div style={{ background: '#FFF0F3', padding: '2rem', borderRadius: '1rem', color: '#DC2626', textAlign: 'center' }}>
                    <h3>{error || 'Session could not be found.'}</h3>
                    <button className="button primary-button" style={{ marginTop: '1rem' }} onClick={() => navigate('/mock-interview')}>
                        Back to Mock Interviews
                    </button>
                </div>
            </div>
        );
    }

    const isCompleted = session.status === 'Completed' || session.status === 'completed';

    // If session is completed, display the final report
    if (isCompleted && session.finalReport) {
        const report = session.finalReport;
        return (
            <div className="mock-interview-view">
                <div className="view-header">
                    <div>
                        <div className="header-badge">
                            <Award size={14} />
                            Performance Assessment Completed
                        </div>
                        <h1>{session.jobRole || session.roleTitle} – Mock Interview Report</h1>
                        <p>{session.interviewType} Round • {session.difficulty} Level</p>
                    </div>

                    <button
                        className="button primary-button"
                        style={{ background: '#10B981', borderColor: '#10B981' }}
                        onClick={() => navigate('/mock-interview')}
                    >
                        Start Another Practice Round
                    </button>
                </div>

                <div className="report-card">
                    {/* Score Banner */}
                    <div className="final-score-banner">
                        <div className="circle-score">
                            <span className="score">{report.overallScore ?? 82}%</span>
                            <span className="lbl">Overall</span>
                        </div>
                        <div className="score-details">
                            <h2>Overall Assessment: {report.overallScore >= 80 ? 'Job Ready! 🚀' : report.overallScore >= 65 ? 'Promising Candidate 💡' : 'Needs Practice 📚'}</h2>
                            <p>{report.summary}</p>
                        </div>
                    </div>

                    {/* Breakdown Grid */}
                    <div className="report-grid">
                        {/* Strengths */}
                        <div className="box">
                            <h3 style={{ color: '#10B981' }}>
                                <CheckCircle2 size={18} />
                                Key Strengths Demonstrated
                            </h3>
                            <ul>
                                {report.strengths?.map((str, i) => (
                                    <li key={i}>
                                        <Check size={16} color="#10B981" />
                                        <span>{str}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Areas for Improvement */}
                        <div className="box">
                            <h3 style={{ color: '#FF6B81' }}>
                                <AlertCircle size={18} />
                                High Priority Improvements
                            </h3>
                            <ul>
                                {report.areasToImprove?.map((area, i) => (
                                    <li key={i}>
                                        <ArrowRight size={16} color="#FF6B81" />
                                        <span>{area}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Action Plan */}
                        <div className="box" style={{ gridColumn: '1 / -1' }}>
                            <h3 style={{ color: '#7657E8' }}>
                                <TrendingUp size={18} />
                                Step-by-Step Personalized Action Plan
                            </h3>
                            <ul>
                                {report.actionPlan?.map((step, i) => (
                                    <li key={i}>
                                        <Sparkles size={16} color="#7657E8" />
                                        <span>{step}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // In Progress Q-by-Q session flow
    const totalQuestions = session.questions?.length || 0;
    const currentIndex = Math.min(activeQuestionIndex, Math.max(0, totalQuestions - 1));
    const currentQ = session.questions?.[currentIndex];
    const isAnswered = Boolean(currentQ?.studentAnswer);
    const isLastQuestion = currentIndex >= totalQuestions - 1;

    return (
        <div className="mock-interview-view">
            <div className="view-header">
                <div>
                    <div className="header-badge">
                        <Mic size={14} />
                        Live Interview in Progress
                    </div>
                    <h1>{session.jobRole || session.roleTitle}</h1>
                    <p>{session.interviewType} Interview • {session.difficulty} Level</p>
                </div>
            </div>

            <div className="session-card">
                {/* Question Switcher Pills */}
                {totalQuestions > 1 && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                        {session.questions?.map((q, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => handleSelectQuestion(idx)}
                                style={{
                                    padding: '0.4rem 0.85rem',
                                    borderRadius: '0.75rem',
                                    border: idx === currentIndex ? '2px solid #7657E8' : '1px solid #E2E8F0',
                                    background: idx === currentIndex ? '#EEE9FF' : q.studentAnswer ? '#ECFDF5' : '#FFFFFF',
                                    color: idx === currentIndex ? '#7657E8' : q.studentAnswer ? '#059669' : '#64748B',
                                    fontWeight: 700,
                                    fontSize: '0.82rem',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.35rem',
                                    transition: 'all 0.15s ease'
                                }}
                            >
                                {q.studentAnswer && <Check size={13} />}
                                Question {idx + 1}
                            </button>
                        ))}
                    </div>
                )}

                {/* Progress bar */}
                <div className="progress-bar-container">
                    <div className="bar-header">
                        <span className="q-badge">Question {currentIndex + 1} of {totalQuestions}</span>
                        <span>{Math.round(((session.questions?.filter(q => q.studentAnswer)?.length || 0) / totalQuestions) * 100)}% Complete</span>
                    </div>
                    <div className="bar-track">
                        <div
                            className="bar-fill"
                            style={{ width: `${((session.questions?.filter(q => q.studentAnswer)?.length || 0) / totalQuestions) * 100}%` }}
                        />
                    </div>
                </div>

                {/* Question Prompt */}
                {currentQ && (
                    <div className="question-prompt-box">
                        <span className="q-type-badge">{currentQ.category || session.interviewType}</span>
                        <h2>{currentQ.question}</h2>
                    </div>
                )}

                {/* Answer Box (if not yet submitted) */}
                {!isAnswered && (
                    <div className="answer-input-container">
                        <div className="input-tools">
                            <span>Your Spoken or Written Response:</span>
                            <button
                                type="button"
                                className={`mic-btn ${isListening ? 'listening' : ''}`}
                                onClick={toggleListening}
                            >
                                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                                {isListening ? 'Listening (Click to Stop)...' : 'Use Voice (Speech-to-Text)'}
                            </button>
                        </div>

                        <textarea
                            placeholder="Speak or type your answer clearly. Explain your thought process, practical examples, or system considerations..."
                            value={currentAnswer}
                            onChange={(e) => setCurrentAnswer(e.target.value)}
                        />

                        {error && (
                            <div style={{ color: '#DC2626', background: '#FFF0F3', padding: '0.75rem', borderRadius: '0.75rem', fontSize: '0.85rem' }}>
                                {error}
                            </div>
                        )}

                        <button
                            className="start-btn"
                            onClick={handleSubmitAnswer}
                            disabled={submitting || !currentAnswer.trim()}
                        >
                            {submitting ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    AI Interviewer is Evaluating Your Response...
                                </>
                            ) : (
                                <>
                                    <Send size={16} />
                                    Submit Answer for Instant Feedback
                                </>
                            )}
                        </button>
                    </div>
                )}

                {/* Evaluated feedback (shown immediately after submitting) */}
                {isAnswered && (
                    <div className="evaluation-feedback-card">
                        <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#25243A', marginBottom: '0.75rem' }}>
                            Your Submitted Response:
                        </h4>
                        <p style={{ background: '#F8F7FF', padding: '1rem', borderRadius: '0.75rem', fontSize: '0.9rem', color: '#25243A', marginBottom: '1.25rem', whiteSpace: 'pre-wrap' }}>
                            "{currentQ.studentAnswer}"
                        </p>

                        <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#25243A', marginBottom: '0.75rem' }}>
                            AI Interviewer Evaluation:
                        </h4>

                        <div className="eval-scores-grid">
                            <div className="score-pill">
                                <div className="score-label">Technical</div>
                                <div className="score-num">{currentQ.evaluation?.technicalScore ?? currentQ.evaluation?.technicalKnowledgeScore ?? 7}/10</div>
                            </div>
                            <div className="score-pill">
                                <div className="score-label">Communication</div>
                                <div className="score-num">{currentQ.evaluation?.communicationScore ?? 8}/10</div>
                            </div>
                            <div className="score-pill">
                                <div className="score-label">Clarity</div>
                                <div className="score-num">{currentQ.evaluation?.clarityScore ?? 7}/10</div>
                            </div>
                            <div className="score-pill">
                                <div className="score-label">Relevance</div>
                                <div className="score-num">{currentQ.evaluation?.relevanceScore ?? 8}/10</div>
                            </div>
                        </div>

                        <div className="eval-text" style={{ marginTop: '1rem' }}>
                            <strong>Feedback: </strong>
                            {currentQ.evaluation?.feedback || 'Good articulation and technical depth.'}
                        </div>

                        {currentQ.evaluation?.strengths && (
                            <div style={{ marginTop: '0.6rem', color: '#059669', fontSize: '0.9rem', lineHeight: '1.4' }}>
                                <strong>Key Strength: </strong>{currentQ.evaluation.strengths}
                            </div>
                        )}

                        {currentQ.evaluation?.improvementTip && (
                            <div style={{ marginTop: '0.4rem', color: '#D97706', fontSize: '0.9rem', lineHeight: '1.4' }}>
                                <strong>Growth Tip: </strong>{currentQ.evaluation.improvementTip}
                            </div>
                        )}

                        {/* Navigation button */}
                        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            {!isLastQuestion ? (
                                <button
                                    className="start-btn"
                                    onClick={handleNextQuestion}
                                    style={{ background: '#7657E8', borderColor: '#7657E8' }}
                                >
                                    Next Question <ArrowRight size={16} />
                                </button>
                            ) : (
                                <button
                                    className="start-btn"
                                    onClick={handleCompleteSession}
                                    disabled={completing}
                                    style={{ background: '#10B981', borderColor: '#10B981' }}
                                >
                                    {completing ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            Generating Final Performance Report...
                                        </>
                                    ) : (
                                        <>
                                            <Award size={18} />
                                            Finish Interview &amp; Generate Performance Report
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
