import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { interviewApi } from '../../services/api';
import {
    HelpCircle,
    Sparkles,
    FileText,
    ArrowRight,
    Loader2,
    Calendar,
    ChevronRight,
    Briefcase
} from 'lucide-react';
import './InterviewPrep.scss';

export const InterviewPrep = () => {
    const navigate = useNavigate();
    const [jobDescription, setJobDescription] = useState('');
    const [selfDescription, setSelfDescription] = useState('');
    const [resumeFile, setResumeFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [recentReports, setRecentReports] = useState([]);

    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchRecentReports();
    }, []);

    const fetchRecentReports = async () => {
        try {
            const res = await interviewApi.getAllReports();
            const list = res?.interviewReports || res?.reports || res?.data || (Array.isArray(res) ? res : []);
            setRecentReports(list);
        } catch (err) {
            console.error('Error fetching past interview reports:', err);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError('File size must be under 5MB.');
                return;
            }
            setResumeFile(file);
            setError('');
        }
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!jobDescription.trim() && !selfDescription.trim() && !resumeFile) {
            setError('Please provide a job description, resume, or background notes.');
            return;
        }

        setError('');
        setLoading(true);

        try {
            const formData = new FormData();
            if (jobDescription.trim()) formData.append('jobDescription', jobDescription.trim());
            if (selfDescription.trim()) formData.append('selfDescription', selfDescription.trim());
            if (resumeFile) formData.append('resume', resumeFile);

            const res = await interviewApi.generateReport(formData);
            const reportId = res?.interviewReport?._id || res?.report?._id || res?.data?._id || res?._id;

            if (reportId) {
                navigate(`/interview/${reportId}`);
            } else {
                setError(res?.message || 'Failed to generate interview strategy.');
            }
        } catch (err) {
            console.error('Interview prep generation error:', err);
            setError(err.response?.data?.message || err.message || 'Error occurred while generating interview questions.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="interview-prep-view">
            {/* Header */}
            <div className="view-header">
                <div>
                    <div className="header-badge">
                        <HelpCircle size={14} />
                        Personalized Strategy &amp; Question Bank
                    </div>
                    <h1>AI Interview Preparation</h1>
                    <p>Synthesize tailored technical, behavioral, project, and coding questions customized to your resume and target job role.</p>
                </div>
            </div>

            {/* Generator Form */}
            {!loading && (
                <div className="generator-card">
                    <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div className="form-group">
                            <label htmlFor="jd">Target Job Description or Role Details</label>
                            <textarea
                                id="jd"
                                placeholder="Paste the job description (responsibilities, required tech stack, seniority)..."
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="self">Candidate Notes / Key Projects (Optional if uploading resume)</label>
                            <textarea
                                id="self"
                                style={{ minHeight: '90px' }}
                                placeholder="e.g. 3rd year CS student at ABC College, built full-stack MERN apps, know React, Node.js, MongoDB..."
                                value={selfDescription}
                                onChange={(e) => setSelfDescription(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label>Attach Resume (Optional PDF/DOCX)</label>
                            <div
                                className="file-input-box"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    style={{ display: 'none' }}
                                    accept=".pdf,.docx,.doc"
                                    onChange={handleFileChange}
                                />
                                <div className="left">
                                    <FileText className="icon" size={20} />
                                    <span className="text">
                                        {resumeFile ? resumeFile.name : 'Upload PDF or DOCX resume for personalized questions'}
                                    </span>
                                </div>
                                <span style={{ fontSize: '0.8rem', color: '#D97706', fontWeight: 700 }}>Choose File</span>
                            </div>
                        </div>

                        {error && (
                            <div style={{ color: '#DC2626', background: '#FFF0F3', padding: '0.75rem 1rem', borderRadius: '0.75rem', fontSize: '0.875rem' }}>
                                {error}
                            </div>
                        )}

                        <button type="submit" className="submit-btn">
                            <Sparkles size={18} />
                            Generate Personalized Interview Strategy &amp; Q&amp;A Bank
                        </button>
                    </form>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="loading-card">
                    <Loader2 size={48} className="animate-spin loading-spinner" />
                    <h3>Synthesizing Tailored Interview Questions...</h3>
                    <p>Analyzing job requirements, curating technical questions, behavioral scenarios, and project deep-dives.</p>
                </div>
            )}

            {/* Recent Strategies */}
            {recentReports.length > 0 && !loading && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#25243A' }}>
                        Your Previous Preparation Reports ({recentReports.length})
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                        {recentReports.map((report) => (
                            <div
                                key={report._id}
                                onClick={() => navigate(`/interview/${report._id}`)}
                                style={{
                                    background: '#FFFFFF',
                                    border: '1px solid rgba(118, 87, 232, 0.12)',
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
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                    <div style={{ fontWeight: 700, color: '#25243A', fontSize: '0.95rem' }}>
                                        {report.title || report.roleTitle || 'Tech Interview Strategy'}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#6E6D8A', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                        <Calendar size={13} />
                                        {new Date(report.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <ChevronRight size={18} color="#7657E8" />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
