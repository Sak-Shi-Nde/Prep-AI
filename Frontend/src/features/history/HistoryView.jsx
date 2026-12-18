import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
    resumeApi,
    jobMatchApi,
    interviewApi,
    mockApi,
    roadmapApi
} from '../../services/api';
import {
    History,
    FileText,
    Target,
    HelpCircle,
    Mic,
    Compass,
    Trash2,
    ArrowRight,
    Loader2,
    Calendar
} from 'lucide-react';
import './HistoryView.scss';

export const HistoryView = () => {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('all');
    const [loading, setLoading] = useState(true);
    const [records, setRecords] = useState([]);

    useEffect(() => {
        fetchAllHistory();
    }, []);

    const fetchAllHistory = async () => {
        setLoading(true);
        try {
            const [resumes, jobMatches, interviews, mocks, roadmaps] = await Promise.allSettled([
                resumeApi.getHistory(),
                jobMatchApi.getHistory(),
                interviewApi.getAllReports(),
                mockApi.getSessions(),
                roadmapApi.getAll()
            ]);

            const unified = [];

            if (resumes.status === 'fulfilled' && resumes.value?.data) {
                resumes.value.data.forEach(item => {
                    unified.push({
                        id: item._id,
                        type: 'resume',
                        typeName: 'Resume Analysis',
                        title: item.targetRole ? `Resume for ${item.targetRole}` : `${item.candidateName || 'Resume'} Analysis`,
                        summary: item.summary || 'ATS compatibility and skills scan.',
                        date: new Date(item.createdAt),
                        score: item.atsScore ? `${item.atsScore} ATS` : null,
                        link: '/resume-analyzer'
                    });
                });
            }

            if (jobMatches.status === 'fulfilled' && jobMatches.value?.data) {
                jobMatches.value.data.forEach(item => {
                    unified.push({
                        id: item._id,
                        type: 'job-match',
                        typeName: 'Job Match',
                        title: item.roleTitle || 'Job Match Analysis',
                        summary: item.summary || 'Job description skill alignment.',
                        date: new Date(item.createdAt),
                        score: item.matchScore ? `${item.matchScore}% Match` : null,
                        link: '/job-matcher'
                    });
                });
            }

            if (interviews.status === 'fulfilled' && interviews.value?.data) {
                interviews.value.data.forEach(item => {
                    unified.push({
                        id: item._id,
                        type: 'interview',
                        typeName: 'Interview Prep',
                        title: item.roleTitle || 'Interview Strategy',
                        summary: 'Personalized Q&A bank with model answers and evaluation criteria.',
                        date: new Date(item.createdAt),
                        score: null,
                        link: `/interview/${item._id}`
                    });
                });
            }

            if (mocks.status === 'fulfilled' && mocks.value?.data) {
                mocks.value.data.forEach(item => {
                    unified.push({
                        id: item._id,
                        type: 'mock',
                        typeName: 'Mock Interview',
                        title: item.roleTitle || 'Mock Session',
                        summary: `${item.interviewType} Interview (${item.difficulty})`,
                        date: new Date(item.createdAt),
                        score: item.finalReport?.overallScore ? `${item.finalReport.overallScore}% Score` : item.status,
                        link: `/mock-interview/${item._id}`
                    });
                });
            }

            if (roadmaps.status === 'fulfilled' && roadmaps.value?.data) {
                roadmaps.value.data.forEach(item => {
                    unified.push({
                        id: item._id,
                        type: 'roadmap',
                        typeName: 'Roadmap',
                        title: `${item.roleTitle} Roadmap`,
                        summary: item.summary || `${item.durationDays} day prep schedule.`,
                        date: new Date(item.createdAt),
                        score: `${item.progressPercentage ?? 0}% Done`,
                        link: '/roadmap'
                    });
                });
            }

            // Sort newest first
            unified.sort((a, b) => b.date - a.date);
            setRecords(unified);
        } catch (err) {
            console.error('History fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteRecord = async (record) => {
        if (!window.confirm(`Delete this ${record.typeName} record?`)) return;

        try {
            if (record.type === 'resume') await resumeApi.delete(record.id);
            else if (record.type === 'job-match') await jobMatchApi.delete(record.id);
            else if (record.type === 'interview') await interviewApi.deleteReport(record.id);
            else if (record.type === 'mock') await mockApi.deleteSession(record.id);
            else if (record.type === 'roadmap') await roadmapApi.delete(record.id);

            setRecords(prev => prev.filter(r => r.id !== record.id));
        } catch (err) {
            console.error('Delete error:', err);
            alert('Failed to delete record.');
        }
    };

    const tabs = [
        { id: 'all', label: 'All Activities' },
        { id: 'resume', label: 'Resumes' },
        { id: 'job-match', label: 'Job Matches' },
        { id: 'interview', label: 'Interview Preps' },
        { id: 'mock', label: 'Mock Interviews' },
        { id: 'roadmap', label: 'Roadmaps' }
    ];

    const filteredRecords = activeTab === 'all'
        ? records
        : records.filter(r => r.type === activeTab);

    return (
        <div className="history-view">
            {/* Header */}
            <div className="view-header">
                <div>
                    <div className="header-badge">
                        <History size={14} />
                        Preparation Logs &amp; Activity Archive
                    </div>
                    <h1>Interview History &amp; Records</h1>
                    <p>Revisit all previous resume scans, job matching analyses, generated interview strategies, and mock evaluations.</p>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="tabs-bar">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Loading */}
            {loading && (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                    <Loader2 size={40} className="animate-spin" style={{ color: '#6366F1', margin: '0 auto 1rem' }} />
                    <p style={{ color: '#6E6D8A', fontWeight: 600 }}>Loading activity history...</p>
                </div>
            )}

            {/* Empty state */}
            {!loading && filteredRecords.length === 0 && (
                <div className="empty-state">
                    <div className="icon-wrap">
                        <History size={32} />
                    </div>
                    <h3>No Records Found</h3>
                    <p>You haven't generated any {activeTab === 'all' ? 'interview preparation' : activeTab} records yet.</p>
                </div>
            )}

            {/* Records Grid */}
            {!loading && filteredRecords.length > 0 && (
                <div className="records-grid">
                    {filteredRecords.map(item => (
                        <div key={item.id} className="record-card">
                            <div className="card-top">
                                <span className={`type-badge ${item.type}`}>
                                    {item.typeName}
                                </span>
                                <span className="date">
                                    {item.date.toLocaleDateString()}
                                </span>
                            </div>

                            <div className="card-mid">
                                <h3>{item.title}</h3>
                                <p>{item.summary}</p>
                            </div>

                            <div className="card-bottom">
                                {item.score ? (
                                    <span className="score-pill">{item.score}</span>
                                ) : (
                                    <span />
                                )}

                                <div className="actions">
                                    <button
                                        className="view-btn"
                                        onClick={() => navigate(item.link)}
                                    >
                                        Revisit <ArrowRight size={13} />
                                    </button>
                                    <button
                                        className="delete-btn"
                                        onClick={() => handleDeleteRecord(item)}
                                        title="Delete Record"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
