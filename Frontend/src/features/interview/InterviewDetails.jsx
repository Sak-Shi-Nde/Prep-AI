import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { interviewApi } from '../../services/api';
import {
    Code,
    MessageSquare,
    Users,
    FolderGit2,
    Terminal,
    ChevronDown,
    ChevronUp,
    Download,
    CheckCircle2,
    Sparkles,
    Send,
    Loader2,
    Lightbulb,
    ArrowLeft,
    HelpCircle
} from 'lucide-react';
import './InterviewPrep.scss';

export const InterviewDetails = () => {
    const { interviewId } = useParams();
    const navigate = useNavigate();

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('technical');
    const [expandedCards, setExpandedCards] = useState({});
    const [answers, setAnswers] = useState({});
    const [evaluating, setEvaluating] = useState({});
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        fetchReport();
    }, [interviewId]);

    const fetchReport = async () => {
        try {
            setLoading(true);
            const res = await interviewApi.getReportById(interviewId);
            const reportData = res?.interviewReport || res?.report || res?.data || res;

            if (reportData && (reportData._id || reportData.technicalQuestions)) {
                setReport(reportData);
                setExpandedCards({ 0: true });
            } else {
                setError(res?.message || 'Report not found.');
            }
        } catch (err) {
            console.error('Fetch error:', err);
            setError('Failed to load interview report.');
        } finally {
            setLoading(false);
        }
    };

    const toggleExpand = (idx) => {
        setExpandedCards(prev => ({
            ...prev,
            [idx]: !prev[idx]
        }));
    };

    const handleAnswerChange = (qIndex, text) => {
        setAnswers(prev => ({
            ...prev,
            [`${activeTab}-${qIndex}`]: text
        }));
    };

    const handleSubmitAnswer = async (qIndex, questionObj) => {
        const key = `${activeTab}-${qIndex}`;
        const userAnswer = answers[key];
        if (!userAnswer || !userAnswer.trim()) {
            alert('Please enter your answer first.');
            return;
        }

        setEvaluating(prev => ({ ...prev, [key]: true }));

        try {
            const res = await interviewApi.evaluateAnswer(interviewId, {
                questionIndex: qIndex,
                questionType: activeTab,
                category: activeTab,
                question: questionObj.question,
                studentAnswer: userAnswer.trim(),
                userAnswer: userAnswer.trim(),
                expectedAnswer: questionObj.answer || ""
            });

            const submission = res?.evaluation || res?.data || {
                score: 80,
                feedback: res?.message || 'Good answer.'
            };

            setReport(prev => {
                const updated = { ...prev };
                const listKey = `${activeTab}Questions`;
                if (updated[listKey] && updated[listKey][qIndex]) {
                    updated[listKey][qIndex].userSubmission = {
                        answer: userAnswer.trim(),
                        score: submission.overallScore ?? submission.score ?? 80,
                        feedback: submission.feedback || 'Good attempt.'
                    };
                }
                return updated;
            });
        } catch (err) {
            console.error('Evaluate answer error:', err);
            alert('Error evaluating answer.');
        } finally {
            setEvaluating(prev => ({ ...prev, [key]: false }));
        }
    };

    const handleDownloadPdf = async () => {
        setDownloading(true);
        try {
            const blob = await interviewApi.downloadResumePdf(interviewId);
            const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${report.title || report.roleTitle || 'PrepAI'}_Tailored_Resume.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
        } catch (err) {
            console.error('Download error:', err);
            alert('Failed to download resume PDF.');
        } finally {
            setDownloading(false);
        }
    };

    if (loading) {
        return (
            <div className="interview-prep-view">
                <div className="loading-card">
                    <Loader2 size={48} className="animate-spin loading-spinner" />
                    <h3>Loading Interview Preparation Strategy...</h3>
                </div>
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="interview-prep-view">
                <div style={{ background: '#FFF0F3', padding: '2rem', borderRadius: '1rem', color: '#DC2626', textAlign: 'center' }}>
                    <h3>{error || 'Report could not be found.'}</h3>
                    <button className="button primary-button" style={{ marginTop: '1rem' }} onClick={() => navigate('/interview-prep')}>
                        Back to Interview Prep
                    </button>
                </div>
            </div>
        );
    }

    const tabs = [
        { id: 'technical', label: 'Technical', icon: Code, list: report.technicalQuestions || [] },
        { id: 'behavioral', label: 'Behavioral', icon: MessageSquare, list: report.behavioralQuestions || [] },
        { id: 'hr', label: 'HR / Culture', icon: Users, list: report.hrQuestions || [] },
        { id: 'project', label: 'Projects', icon: FolderGit2, list: report.projectQuestions || [] },
        { id: 'coding', label: 'Coding / Algorithmic', icon: Terminal, list: report.codingQuestions || [] }
    ].filter(t => t.list.length > 0);

    const currentTabObj = tabs.find(t => t.id === activeTab) || tabs[0];
    const questionsList = currentTabObj?.list || [];

    return (
        <div className="interview-prep-view">
            <div className="details-container">
                {/* Back button & Action Header */}
                <div className="top-actions-bar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button
                            onClick={() => navigate('/interview-prep')}
                            style={{ background: '#F8F7FF', border: '1px solid rgba(118, 87, 232, 0.2)', padding: '0.5rem', borderRadius: '0.6rem', cursor: 'pointer', color: '#25243A', display: 'flex' }}
                        >
                            <ArrowLeft size={18} />
                        </button>
                        <div className="title-info">
                            <h2>{report.title || report.roleTitle || 'Tailored Interview Strategy'}</h2>
                            <p>Created on {new Date(report.createdAt).toLocaleDateString()} • {questionsList.length} Questions in current section</p>
                        </div>
                    </div>

                    <div className="actions">
                        <button
                            className="button primary-button"
                            onClick={handleDownloadPdf}
                            disabled={downloading}
                            style={{ background: '#7657E8', borderColor: '#7657E8' }}
                        >
                            {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                            Download Tailored ATS Resume
                        </button>
                    </div>
                </div>

                {/* Category Navigation Tabs */}
                <div className="category-tabs">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                className={`tab-btn ${isActive ? 'active' : ''}`}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    setExpandedCards({ 0: true });
                                }}
                            >
                                <Icon size={16} />
                                {tab.label}
                                <span className="count-pill">{tab.list.length}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Questions Stack */}
                <div className="questions-stack">
                    {questionsList.map((q, idx) => {
                        const isExpanded = !!expandedCards[idx];
                        const diffClass = (q.difficulty || 'medium').toLowerCase();
                        const key = `${activeTab}-${idx}`;
                        const currentInput = answers[key] ?? (q.userSubmission?.answer || '');
                        const isSubmitting = !!evaluating[key];

                        return (
                            <div key={idx} className="question-card">
                                <div className="question-header" onClick={() => toggleExpand(idx)}>
                                    <div className="q-left">
                                        <span className={`q-badge ${diffClass}`}>
                                            {q.difficulty || 'Medium'}
                                        </span>
                                        <div className="q-text">
                                            {idx + 1}. {q.question}
                                        </div>
                                    </div>
                                    <div className={`chevron ${isExpanded ? 'open' : ''}`}>
                                        <ChevronDown size={20} />
                                    </div>
                                </div>

                                {isExpanded && (
                                    <div className="question-body">
                                        {/* Interviewer Intention */}
                                        {q.intention && (
                                            <div className="section-block">
                                                <div className="sec-label intent">
                                                    <Lightbulb size={14} />
                                                    Interviewer's Evaluation Goal
                                                </div>
                                                <p>{q.intention}</p>
                                            </div>
                                        )}

                                        {/* Model Answer */}
                                        {q.answer && (
                                            <div className="section-block">
                                                <div className="sec-label answer">
                                                    <CheckCircle2 size={14} />
                                                    Model High-Impact Answer
                                                </div>
                                                <p>{q.answer}</p>
                                            </div>
                                        )}

                                        {/* Important Concepts */}
                                        {(q.importantConcepts?.length > 0 || q.keyConcepts?.length > 0) && (
                                            <div className="section-block">
                                                <div className="sec-label concepts">
                                                    <Sparkles size={14} />
                                                    Crucial Concepts &amp; Keywords
                                                </div>
                                                <div className="concepts-tags">
                                                    {(q.importantConcepts || q.keyConcepts || []).map((c, i) => (
                                                        <span key={i} className="concept-pill">{c}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Follow Up Questions */}
                                        {(q.followUpQuestions?.length > 0 || (q.followUp && [q.followUp])) && (
                                            <div className="section-block">
                                                <div className="sec-label followup">
                                                    <HelpCircle size={14} />
                                                    Potential Follow-Up Questions
                                                </div>
                                                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.9rem', color: '#25243A' }}>
                                                    {(q.followUpQuestions || (q.followUp ? [q.followUp] : [])).map((fq, i) => (
                                                        <li key={i} style={{ marginBottom: '0.25rem' }}>{fq}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {/* Interactive Answer Box */}
                                        <div className="answer-test-box">
                                            <div className="box-header">
                                                <span>Practice Your Answer &amp; Get AI Feedback</span>
                                                {q.userSubmission?.score && (
                                                    <span style={{ color: '#10B981', fontWeight: 800 }}>
                                                        Score: {q.userSubmission.score}/100
                                                    </span>
                                                )}
                                            </div>

                                            <textarea
                                                placeholder="Type your answer here in your own words..."
                                                value={currentInput}
                                                onChange={(e) => handleAnswerChange(idx, e.target.value)}
                                            />

                                            <button
                                                className="submit-answer-btn"
                                                onClick={() => handleSubmitAnswer(idx, q)}
                                                disabled={isSubmitting}
                                            >
                                                {isSubmitting ? (
                                                    <>
                                                        <Loader2 size={14} className="animate-spin" />
                                                        Evaluating...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Send size={14} />
                                                        Submit for AI Feedback
                                                    </>
                                                )}
                                            </button>

                                            {/* AI Evaluation Result */}
                                            {q.userSubmission && (
                                                <div className="evaluation-result">
                                                    <div className="eval-header">
                                                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#25243A' }}>
                                                            AI Analysis of Your Answer:
                                                        </span>
                                                        <span className="score-tag">
                                                            Score: {q.userSubmission.score}/100
                                                        </span>
                                                    </div>
                                                    <div className="feedback-text">
                                                        {q.userSubmission.feedback}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
