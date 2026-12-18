import React, { useState, useRef } from 'react';
import { jobMatchApi } from '../../services/api';
import {
    Target,
    Sparkles,
    UploadCloud,
    FileText,
    CheckCircle2,
    AlertCircle,
    XCircle,
    Loader2,
    Check,
    Layers,
    ListChecks,
    BookOpen,
    ArrowRight
} from 'lucide-react';
import './JobMatch.scss';

const SAMPLE_ROLES = [
    {
        name: 'Frontend Developer',
        jd: `Frontend Developer (React / Next.js)
Responsibilities:
- Build responsive, fast, and accessible user interfaces using React, TypeScript, and modern CSS/Tailwind.
- Integrate REST and GraphQL APIs, managing client-side caching with React Query or Redux.
- Optimize web vitals and cross-browser performance.
Qualifications:
- Bachelor's in Computer Science or related degree.
- 1-3 years experience with modern JavaScript (ES6+), React hooks, and Webpack/Vite.
- Strong knowledge of Git, responsive design, and automated testing (Jest, Cypress).`
    },
    {
        name: 'Backend Developer',
        jd: `Backend Developer (Node.js / Express)
Responsibilities:
- Design, build, and maintain scalable microservices and RESTful APIs with Node.js and Express.
- Manage database schemas, indexes, and queries using MongoDB and PostgreSQL.
- Implement secure JWT/OAuth authentication, role-based access control, and rate limiting.
Qualifications:
- Solid understanding of data structures, algorithms, and backend architectures.
- Experience with Docker, Redis caching, CI/CD pipelines, and cloud services (AWS/GCP).`
    },
    {
        name: 'Full Stack Developer',
        jd: `Full Stack Developer (MERN Stack)
Responsibilities:
- Develop end-to-end features across MongoDB, Express, React, and Node.js.
- Build clean, interactive dashboards and integrate third-party AI APIs.
- Collaborate on system design, database indexing, and state management.
Qualifications:
- Proficient in JavaScript/TypeScript, React 18+, Node.js, and NoSQL databases.
- Familiarity with Git, automated unit tests, and cloud deployments.`
    },
    {
        name: 'Java Developer',
        jd: `Java / Spring Boot Developer
Responsibilities:
- Design enterprise web applications and microservices using Java 17+ and Spring Boot.
- Implement secure REST APIs with Spring Security and Hibernate/JPA ORM.
- Write robust unit and integration tests using JUnit and Mockito.
Qualifications:
- Strong core Java, OOP principles, multi-threading, and design patterns.
- Experience with SQL databases (MySQL/PostgreSQL), Maven/Gradle, and Kafka.`
    },
    {
        name: 'Python Developer',
        jd: `Python Developer (FastAPI / Django)
Responsibilities:
- Build high-performance asynchronous web services using Python 3.11+ and FastAPI.
- Manage database interactions with SQLAlchemy and PostgreSQL.
- Create automated scrapers, data pipelines, and background celery tasks.
Qualifications:
- Strong proficiency in Python, RESTful API design, and asynchronous programming (asyncio).
- Experience with PyTest, Docker, and Linux environments.`
    },
    {
        name: 'AI/ML Engineer',
        jd: `AI / Machine Learning Engineer
Responsibilities:
- Develop and deploy Generative AI applications using LLMs, LangChain, and Vector Databases (Pinecone/Chroma).
- Fine-tune and evaluate open-source models using PyTorch, Hugging Face, and LoRA.
- Design agentic workflows and prompt engineering pipelines with Google Gemini or OpenAI.
Qualifications:
- Degree in Computer Science, Data Science, or related field.
- Strong Python skills, knowledge of embeddings, RAG architectures, and model inference optimization.`
    },
    {
        name: 'Data Analyst',
        jd: `Data Analyst
Responsibilities:
- Extract, clean, and analyze complex datasets using SQL and Python (Pandas, NumPy).
- Design interactive executive dashboards using Tableau, PowerBI, or Metabase.
- Conduct A/B testing and statistical analyses to deliver actionable business insights.
Qualifications:
- Strong SQL querying skills (window functions, CTEs) and data wrangling experience.
- Excellent communication skills and ability to present data-driven narratives.`
    }
];

export const JobMatchAnalyzer = () => {
    const [selectedRoleIndex, setSelectedRoleIndex] = useState(null);
    const [jobDescription, setJobDescription] = useState('');
    const [resumeFile, setResumeFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);

    const fileInputRef = useRef(null);

    const handleSelectPreset = (index) => {
        setSelectedRoleIndex(index);
        setJobDescription(SAMPLE_ROLES[index].jd);
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError('Resume file must be under 5MB.');
                return;
            }
            setResumeFile(file);
            setError('');
        }
    };

    const handleAnalyze = async () => {
        if (!jobDescription.trim()) {
            setError('Please provide a job description or select one of the sample roles.');
            return;
        }

        setError('');
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('jobDescription', jobDescription.trim());
            if (resumeFile) {
                formData.append('resume', resumeFile);
            }

            const res = await jobMatchApi.analyze(formData);
            if (res.success && res.data) {
                setResult(res.data);
            } else {
                setError(res.message || 'Failed to analyze job match.');
            }
        } catch (err) {
            console.error('Job match error:', err);
            setError(err.response?.data?.message || 'Error occurred during job match analysis.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="job-match-view">
            {/* Header */}
            <div className="view-header">
                <div>
                    <div className="header-badge">
                        <Target size={14} />
                        Smart JD Alignment &amp; Gap Scanner
                    </div>
                    <h1>Job Description Analyzer</h1>
                    <p>Compare any target job description with your resume to see exact skill matches, gaps, and tailored recommendations.</p>
                </div>
            </div>

            {/* Form */}
            {!result && !loading && (
                <>
                    {/* Preset Role Pills */}
                    <div className="preset-roles-section">
                        <span className="preset-label">
                            <Layers size={16} color="#35B8D5" />
                            Or choose a sample tech role to test immediately:
                        </span>
                        <div className="pills-wrapper">
                            {SAMPLE_ROLES.map((role, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    className={`role-pill ${selectedRoleIndex === idx ? 'active' : ''}`}
                                    onClick={() => handleSelectPreset(idx)}
                                >
                                    {role.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-card">
                        <div className="form-group">
                            <label htmlFor="jd-input">Paste Target Job Description (JD)</label>
                            <textarea
                                id="jd-input"
                                placeholder="Paste requirements, responsibilities, and required qualifications here..."
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                            />
                        </div>

                        <div className="resume-selection">
                            <span className="resume-title">Upload Resume to Compare Against (Optional if previously analyzed)</span>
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
                                        {resumeFile ? resumeFile.name : 'Select PDF or DOCX resume to compare'}
                                    </span>
                                </div>
                                <span style={{ fontSize: '0.8rem', color: '#7657E8', fontWeight: 700 }}>Browse</span>
                            </div>
                        </div>

                        {error && (
                            <div style={{ color: '#DC2626', background: '#FFF0F3', padding: '0.75rem 1rem', borderRadius: '0.75rem', fontSize: '0.875rem' }}>
                                {error}
                            </div>
                        )}

                        <button
                            className="submit-btn"
                            disabled={!jobDescription.trim()}
                            onClick={handleAnalyze}
                        >
                            <Sparkles size={18} />
                            Calculate Job Compatibility &amp; Skill Gaps
                        </button>
                    </div>
                </>
            )}

            {/* Loading */}
            {loading && (
                <div className="loading-card">
                    <Loader2 size={48} className="animate-spin loading-spinner" />
                    <h3>Analyzing Job Requirements &amp; Skill Alignment...</h3>
                    <p>Comparing your background against required qualifications, detecting missing competencies, and generating strategy.</p>
                </div>
            )}

            {/* Results */}
            {result && !loading && (
                <div className="match-result">
                    {/* Score Banner */}
                    <div className="score-banner">
                        <div className="score-circle-wrapper">
                            <div className="score-circle">
                                <span className="score-val">{result.matchScore ?? 80}%</span>
                                <span className="score-label">Compatibility</span>
                            </div>
                        </div>

                        <div className="score-meta">
                            <h2>{result.roleTitle || 'Job Compatibility Analysis'}</h2>
                            <p>{result.summary || 'Here is your personalized compatibility breakdown against this role.'}</p>
                        </div>

                        <div>
                            <button
                                className="button primary-button"
                                style={{ background: '#35B8D5', borderColor: '#35B8D5' }}
                                onClick={() => {
                                    setResult(null);
                                    setSelectedRoleIndex(null);
                                }}
                            >
                                Analyze Another Job
                            </button>
                        </div>
                    </div>

                    {/* Skill Breakdown */}
                    <div className="skills-breakdown-grid">
                        <div className="skill-col">
                            <div className="col-header matched">
                                <CheckCircle2 size={20} />
                                Matched Skills ({result.matchedSkills?.length || 0})
                            </div>
                            <div className="badges">
                                {result.matchedSkills?.map((s, i) => (
                                    <span key={i} className="badge-item matched">{s}</span>
                                ))}
                            </div>
                        </div>

                        <div className="skill-col">
                            <div className="col-header partial">
                                <AlertCircle size={20} />
                                Partially Matched ({result.partiallyMatchedSkills?.length || 0})
                            </div>
                            <div className="badges">
                                {result.partiallyMatchedSkills?.map((s, i) => (
                                    <span key={i} className="badge-item partial">{s}</span>
                                ))}
                            </div>
                        </div>

                        <div className="skill-col">
                            <div className="col-header missing">
                                <XCircle size={20} />
                                Missing Skills ({result.missingSkills?.length || 0})
                            </div>
                            <div className="badges">
                                {result.missingSkills?.map((s, i) => (
                                    <span key={i} className="badge-item missing">+ {s}</span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* JD Details & Recommendations */}
                    <div className="jd-details-grid">
                        {/* Extracted Responsibilities */}
                        <div className="info-card">
                            <h3>
                                <ListChecks size={20} color="#7657E8" />
                                Core Responsibilities
                            </h3>
                            <ul>
                                {result.extractedRequirements?.responsibilities?.map((item, i) => (
                                    <li key={i}>
                                        <ArrowRight size={16} />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Extracted Qualifications */}
                        <div className="info-card">
                            <h3>
                                <BookOpen size={20} color="#FF6B81" />
                                Key Qualifications Required
                            </h3>
                            <ul>
                                {result.extractedRequirements?.qualifications?.map((item, i) => (
                                    <li key={i}>
                                        <ArrowRight size={16} color="#FF6B81" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Recommendations */}
                        <div className="info-card" style={{ gridColumn: '1 / -1' }}>
                            <h3>
                                <Sparkles size={20} color="#35B8D5" />
                                Recommended Preparation &amp; Application Strategy
                            </h3>
                            <ul>
                                {result.recommendations?.map((item, i) => (
                                    <li key={i}>
                                        <Check size={18} color="#10B981" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
