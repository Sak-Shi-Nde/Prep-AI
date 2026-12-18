import React, { useState, useEffect } from 'react';
import { roadmapApi } from '../../services/api';
import { useAuth } from '../auth/hooks/useAuth';
import {
    Compass,
    Sparkles,
    Check,
    Calendar,
    BookOpen,
    Loader2,
    CheckCircle2,
    Clock,
    Plus,
    Trash2
} from 'lucide-react';
import './RoadmapView.scss';

export const RoadmapView = () => {
    const { user } = useAuth();
    const [roadmaps, setRoadmaps] = useState([]);
    const [activeRoadmap, setActiveRoadmap] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [targetRole, setTargetRole] = useState(user?.targetJobRole || 'Full Stack Developer');
    const [missingSkillsInput, setMissingSkillsInput] = useState('TypeScript, Testing (Jest), WebSockets, System Design');
    const [durationDays, setDurationDays] = useState(14);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user?.targetJobRole) {
            setTargetRole(user.targetJobRole);
        }
    }, [user]);

    useEffect(() => {
        fetchRoadmaps();
    }, []);

    const fetchRoadmaps = async () => {
        try {
            setLoading(true);
            const res = await roadmapApi.getAll();
            const list = res?.roadmaps || res?.data || (Array.isArray(res) ? res : []);
            setRoadmaps(list);
            if (list.length > 0) {
                setActiveRoadmap(list[0]);
            }
        } catch (err) {
            console.error('Fetch roadmaps error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        const role = (targetRole || user?.targetJobRole || '').trim();
        if (!role) {
            setError('Please provide a target role.');
            return;
        }

        setError('');
        setGenerating(true);

        const skillsArray = missingSkillsInput
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);

        try {
            const res = await roadmapApi.generate({
                targetRole: role,
                missingSkills: skillsArray,
                durationDays: Number(durationDays)
            });

            const newRoadmap = res?.roadmap || res?.data;
            if (newRoadmap) {
                setRoadmaps(prev => [newRoadmap, ...prev]);
                setActiveRoadmap(newRoadmap);
            } else {
                setError(res?.message || 'Failed to generate roadmap.');
            }
        } catch (err) {
            console.error('Generate roadmap error:', err);
            setError(err.response?.data?.message || err.message || 'Error generating roadmap.');
        } finally {
            setGenerating(false);
        }
    };

    const handleToggleTask = async (dayNum, taskIndex) => {
        if (!activeRoadmap) return;

        // Optimistically update local UI
        const dailyTasks = activeRoadmap.dailyTasks || activeRoadmap.dailySchedule || [];
        const updatedDays = dailyTasks.map(d => {
            if (d.day === dayNum) {
                const updatedTasks = (d.tasks || []).map((t, idx) => {
                    if (idx === taskIndex) {
                        const isDone = t.completed !== undefined ? t.completed : t.isCompleted;
                        return { ...t, completed: !isDone, isCompleted: !isDone };
                    }
                    return t;
                });
                return { ...d, tasks: updatedTasks };
            }
            return d;
        });

        let total = 0;
        let completed = 0;
        updatedDays.forEach(d => {
            (d.tasks || []).forEach(t => {
                total++;
                if (t.completed || t.isCompleted) completed++;
            });
        });
        const progressPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

        setActiveRoadmap(prev => ({
            ...prev,
            dailyTasks: updatedDays,
            dailySchedule: updatedDays,
            overallProgress: progressPercentage,
            progressPercentage
        }));

        try {
            await roadmapApi.toggleTask(activeRoadmap._id, { day: dayNum, taskIndex });
        } catch (err) {
            console.error('Error toggling task:', err);
            fetchRoadmaps();
        }
    };

    const handleDeleteRoadmap = async (id) => {
        if (!window.confirm('Are you sure you want to delete this roadmap?')) return;
        try {
            await roadmapApi.delete(id);
            const remaining = roadmaps.filter(r => r._id !== id);
            setRoadmaps(remaining);
            setActiveRoadmap(remaining[0] || null);
        } catch (err) {
            console.error('Delete roadmap error:', err);
        }
    };

    const scheduleList = activeRoadmap?.dailyTasks || activeRoadmap?.dailySchedule || [];

    return (
        <div className="roadmap-view">
            {/* Header */}
            <div className="view-header">
                <div>
                    <div className="header-badge">
                        <Compass size={14} />
                        Personalized Career Prep Plan
                    </div>
                    <h1>Learning Roadmap &amp; Daily Goals</h1>
                    <p>Track your step-by-step day-wise path to master missing skills, tackle practice questions, and ace interviews.</p>
                </div>

                {activeRoadmap && (
                    <button
                        className="button outline-button"
                        onClick={() => setActiveRoadmap(null)}
                    >
                        <Plus size={16} />
                        Generate New Roadmap
                    </button>
                )}
            </div>

            {/* Generator Form */}
            {!activeRoadmap && (
                <div className="generator-card">
                    <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div className="form-group">
                            <label htmlFor="role">Target Job Role</label>
                            <input
                                id="role"
                                type="text"
                                placeholder="e.g. Frontend Developer, Full Stack Engineer, AI Intern"
                                value={targetRole}
                                onChange={(e) => setTargetRole(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="skills">Missing Skills / Topics to Cover (Comma Separated)</label>
                            <input
                                id="skills"
                                type="text"
                                placeholder="e.g. TypeScript, Redis, System Design, Docker, SQL"
                                value={missingSkillsInput}
                                onChange={(e) => setMissingSkillsInput(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="days">Preparation Timeline</label>
                            <select
                                id="days"
                                value={durationDays}
                                onChange={(e) => setDurationDays(e.target.value)}
                            >
                                <option value={7}>7 Days (Intensive Sprint)</option>
                                <option value={14}>14 Days (Recommended)</option>
                                <option value={30}>30 Days (Comprehensive Mastery)</option>
                            </select>
                        </div>

                        {error && (
                            <div style={{ color: '#DC2626', background: '#FFF0F3', padding: '0.75rem', borderRadius: '0.75rem', fontSize: '0.85rem' }}>
                                {error}
                            </div>
                        )}

                        <button type="submit" className="generate-btn" disabled={generating}>
                            {generating ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Synthesizing Day-by-Day Preparation Plan...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={18} />
                                    Generate Personalized Learning Roadmap
                                </>
                            )}
                        </button>
                    </form>
                </div>
            )}

            {/* Active Roadmap View */}
            {activeRoadmap && (
                <div className="active-roadmap-container">
                    {/* Progress Banner */}
                    <div className="progress-banner">
                        <div className="circle-progress-wrapper">
                            <div className="circle-progress">
                                <span className="val">{activeRoadmap.overallProgress ?? activeRoadmap.progressPercentage ?? 0}%</span>
                                <span className="lbl">Completed</span>
                            </div>
                        </div>

                        <div className="progress-meta">
                            <h2>{activeRoadmap.title || activeRoadmap.targetRole}</h2>
                            <p>{activeRoadmap.summary || 'Click task checkboxes below to track your daily progress.'}</p>
                            <div className="skill-tags">
                                {activeRoadmap.missingSkills?.map((s, i) => (
                                    <span key={i} className="skill-tag">{s}</span>
                                ))}
                            </div>
                        </div>

                        <div>
                            <button
                                className="button"
                                style={{ background: '#FFF0F3', color: '#FF6B81', border: '1px solid rgba(255,107,129,0.2)' }}
                                onClick={() => handleDeleteRoadmap(activeRoadmap._id)}
                                title="Delete Roadmap"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Day Cards Stack */}
                    <div className="days-list">
                        {scheduleList.map((dayObj) => (
                            <div key={dayObj.day} className="day-card">
                                <div className="day-header">
                                    <span className="day-badge">Day {dayObj.day}</span>
                                    <div className="day-focus">{dayObj.focus}</div>
                                </div>

                                <div className="tasks-checklist">
                                    {(dayObj.tasks || []).map((task, tIdx) => {
                                        const isDone = task.completed !== undefined ? task.completed : task.isCompleted;
                                        const text = task.taskText || task.title || (typeof task === 'string' ? task : 'Study task');
                                        return (
                                            <div
                                                key={tIdx}
                                                className={`task-item ${isDone ? 'completed' : ''}`}
                                                onClick={() => handleToggleTask(dayObj.day, tIdx)}
                                            >
                                                <div className={`checkbox-box ${isDone ? 'checked' : ''}`}>
                                                    {isDone && <Check size={14} />}
                                                </div>
                                                <span className="task-title">{text}</span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {dayObj.practiceProblems?.length > 0 && (
                                    <div className="practice-problems-box">
                                        <h4>
                                            <BookOpen size={14} />
                                            Recommended Practice Problems &amp; Interview Questions
                                        </h4>
                                        <ul>
                                            {dayObj.practiceProblems.map((prob, pIdx) => (
                                                <li key={pIdx}>• {typeof prob === 'string' ? prob : prob.question}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
