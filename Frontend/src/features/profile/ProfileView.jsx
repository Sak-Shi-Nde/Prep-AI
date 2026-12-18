import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/hooks/useAuth';
import { authApi } from '../../services/api';
import {
    User,
    GraduationCap,
    Briefcase,
    Code,
    Sparkles,
    Check,
    Save,
    Loader2,
    BookOpen
} from 'lucide-react';
import './ProfileView.scss';

export const ProfileView = () => {
    const { user, refreshUser } = useAuth();

    const [fullName, setFullName] = useState('');
    const [collegeName, setCollegeName] = useState('');
    const [graduationYear, setGraduationYear] = useState('');
    const [education, setEducation] = useState('B.Tech / B.E.');
    const [targetJobRole, setTargetJobRole] = useState('');
    const [technicalSkillsInput, setTechnicalSkillsInput] = useState('');
    const [careerInterestsInput, setCareerInterestsInput] = useState('');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            setFullName(user.fullName || user.username || '');
            setCollegeName(user.collegeName || '');
            setGraduationYear(user.graduationYear ? String(user.graduationYear) : '');
            setEducation(user.education || 'B.Tech / B.E.');
            setTargetJobRole(user.targetJobRole || '');
            setTechnicalSkillsInput(
                Array.isArray(user.technicalSkills)
                    ? user.technicalSkills.join(', ')
                    : (user.technicalSkills || '')
            );
            setCareerInterestsInput(
                Array.isArray(user.careerInterests)
                    ? user.careerInterests.join(', ')
                    : (user.careerInterests || '')
            );
        }
    }, [user]);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');
        setError('');

        const technicalSkills = technicalSkillsInput
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);

        const careerInterests = careerInterestsInput
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);

        try {
            const res = await authApi.updateProfile({
                fullName: fullName.trim(),
                collegeName: collegeName.trim(),
                graduationYear: graduationYear ? Number(graduationYear) : undefined,
                education,
                targetJobRole: targetJobRole.trim(),
                technicalSkills,
                careerInterests
            });

            const updated = res?.user || res?.data || (res?.success && res);

            if (updated) {
                setMessage('Profile updated successfully! Changes saved to your account.');
                if (refreshUser) {
                    await refreshUser();
                }
            } else {
                setError(res?.message || 'Failed to update profile.');
            }
        } catch (err) {
            console.error('Update profile error:', err);
            setError(err.response?.data?.message || err.message || 'Error saving profile.');
        } finally {
            setSaving(false);
        }
    };

    const initialLetter = fullName ? fullName.charAt(0).toUpperCase() : (user?.username ? user.username.charAt(0).toUpperCase() : 'S');
    const skillsList = technicalSkillsInput.split(',').map(s => s.trim()).filter(Boolean);

    return (
        <div className="profile-view">
            {/* Header */}
            <div className="view-header">
                <div>
                    <div className="header-badge">
                        <User size={14} />
                        Student Profile &amp; Preferences
                    </div>
                    <h1>Student Profile Management</h1>
                    <p>Keep your academic background, target roles, and core skills up to date so PrepAI can personalize your questions.</p>
                </div>
            </div>

            <div className="profile-layout">
                {/* Sidebar Summary Card */}
                <div className="profile-sidebar">
                    <div className="profile-card">
                        <div className="avatar-circle">
                            {initialLetter}
                        </div>
                        <div className="name">{fullName || user?.username || 'Student'}</div>
                        <div className="email">{user?.email}</div>

                        {targetJobRole ? (
                            <div className="target-role-badge">
                                <Briefcase size={12} style={{ display: 'inline', marginRight: 4 }} />
                                {targetJobRole}
                            </div>
                        ) : (
                            <div className="target-role-badge" style={{ background: '#F8F7FF', color: '#6E6D8A' }}>
                                No target role set
                            </div>
                        )}
                    </div>
                </div>

                {/* Form Card */}
                <div className="profile-form-card">
                    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                        {/* Basic Details */}
                        <div>
                            <div className="form-section-title">
                                <User size={18} color="#7657E8" />
                                Personal &amp; Target Information
                            </div>
                            <div className="form-grid" style={{ marginTop: '1rem' }}>
                                <div className="form-group">
                                    <label htmlFor="name">Full Name</label>
                                    <input
                                        id="name"
                                        type="text"
                                        placeholder="Sakshi Sharma"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="target">Target Job Role</label>
                                    <input
                                        id="target"
                                        type="text"
                                        placeholder="e.g. Frontend Developer, Full Stack Engineer"
                                        value={targetJobRole}
                                        onChange={(e) => setTargetJobRole(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Academic Details */}
                        <div>
                            <div className="form-section-title">
                                <GraduationCap size={18} color="#FF6B81" />
                                Education &amp; University
                            </div>
                            <div className="form-grid" style={{ marginTop: '1rem' }}>
                                <div className="form-group">
                                    <label htmlFor="college">College / University Name</label>
                                    <input
                                        id="college"
                                        type="text"
                                        placeholder="e.g. Delhi Technological University"
                                        value={collegeName}
                                        onChange={(e) => setCollegeName(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="degree">Degree / Course</label>
                                    <select
                                        id="degree"
                                        value={education}
                                        onChange={(e) => setEducation(e.target.value)}
                                    >
                                        <option value="B.Tech / B.E.">B.Tech / B.E.</option>
                                        <option value="B.Sc / B.C.A.">B.Sc / B.C.A.</option>
                                        <option value="M.Tech / M.E.">M.Tech / M.E.</option>
                                        <option value="M.C.A. / M.Sc">M.C.A. / M.Sc</option>
                                        <option value="Other">Other Degree</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="gradYear">Graduation Year</label>
                                    <input
                                        id="gradYear"
                                        type="number"
                                        placeholder="e.g. 2026"
                                        value={graduationYear}
                                        onChange={(e) => setGraduationYear(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Skills & Interests */}
                        <div>
                            <div className="form-section-title">
                                <Code size={18} color="#35B8D5" />
                                Technical Skills &amp; Interests
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                                <div className="form-group">
                                    <label htmlFor="skills">Technical Skills (Comma separated)</label>
                                    <input
                                        id="skills"
                                        type="text"
                                        placeholder="JavaScript, React, Node.js, Express, MongoDB, Python, Git"
                                        value={technicalSkillsInput}
                                        onChange={(e) => setTechnicalSkillsInput(e.target.value)}
                                    />
                                    {skillsList.length > 0 && (
                                        <div className="chips-preview">
                                            {skillsList.map((skill, i) => (
                                                <span key={i} className="chip">{skill}</span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="interests">Career Interests (Comma separated)</label>
                                    <input
                                        id="interests"
                                        type="text"
                                        placeholder="Full Stack Web Development, Generative AI, Cloud Computing"
                                        value={careerInterestsInput}
                                        onChange={(e) => setCareerInterestsInput(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        {message && (
                            <div style={{ color: '#10B981', background: '#E6F9F3', padding: '0.75rem 1rem', borderRadius: '0.75rem', fontSize: '0.875rem' }}>
                                {message}
                            </div>
                        )}

                        {error && (
                            <div style={{ color: '#DC2626', background: '#FFF0F3', padding: '0.75rem 1rem', borderRadius: '0.75rem', fontSize: '0.875rem' }}>
                                {error}
                            </div>
                        )}

                        <button type="submit" className="save-btn" disabled={saving}>
                            {saving ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    Saving Profile...
                                </>
                            ) : (
                                <>
                                    <Save size={16} />
                                    Save Profile Changes
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};
