import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router';
import "../auth.form.scss";
import { useAuth } from '../hooks/useAuth';
import { Sparkles, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';

const Login = () => {
    const { user, loading, handleLogin } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        const result = await handleLogin({ email, password });
        setSubmitting(false);

        if (result.success) {
            navigate("/dashboard");
        } else {
            setError(result.message);
        }
    };

    if (loading && !submitting) {
        return (
            <main className="auth-page">
                <div style={{ textAlign: 'center', color: '#6E6D8A' }}>
                    <Loader2 size={36} className="animate-spin" style={{ color: '#7657E8', margin: '0 auto 1rem' }} />
                    <p style={{ fontWeight: 600 }}>Checking authentication...</p>
                </div>
            </main>
        );
    }

    return (
        <main className="auth-page">
            <div className="auth-card">
                {/* Header */}
                <div className="auth-header">
                    <div className="brand-badge">
                        <Sparkles size={14} />
                        PrepAI Studio
                    </div>
                    <h1>Welcome Back</h1>
                    <p>Enter your credentials to access your interview strategies and dashboard</p>
                </div>

                {/* Error Banner */}
                {error && (
                    <div className="auth-error">
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email Address</label>
                        <div className="input-wrapper">
                            <span className="input-icon">
                                <Mail size={16} />
                            </span>
                            <input
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                type="email"
                                id="email"
                                name="email"
                                placeholder="student@college.edu"
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <div className="input-wrapper">
                            <span className="input-icon">
                                <Lock size={16} />
                            </span>
                            <input
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                type="password"
                                id="password"
                                name="password"
                                placeholder="••••••••"
                                autoComplete="current-password"
                            />
                        </div>
                    </div>

                    <button disabled={submitting} type="submit" className="auth-button" style={{ marginTop: '0.5rem', width: '100%' }}>
                        {submitting ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                Signing in...
                            </>
                        ) : (
                            'Sign In to Dashboard'
                        )}
                    </button>
                </form>

                <div className="auth-footer">
                    Don't have an account yet? <Link to="/register">Create one for free</Link>
                </div>
            </div>
        </main>
    );
};

export default Login;
