const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const app = express();

const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174',
    'http://localhost:3000'
];

// Allow requests from React frontend
app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Root health check / status route
app.get('/', (req, res) => {
    res.json({
        status: "online",
        appName: "PrepAI API Engine",
        version: "2.0.0",
        message: "PrepAI Backend API is operational!",
        frontendUrl: "http://localhost:5173",
        endpoints: {
            auth: "/api/auth",
            resume: "/api/resume",
            jobMatch: "/api/job-match",
            interview: "/api/interview",
            mock: "/api/mock",
            roadmap: "/api/roadmap",
            dashboard: "/api/dashboard"
        }
    });
});

// Import modular routes
const authRouter = require('./routes/auth.routes');
const resumeRouter = require('./routes/resume.routes');
const jobMatchRouter = require('./routes/jobMatch.routes');
const interviewRouter = require('./routes/interview.routes');
const mockRouter = require('./routes/mockInterview.routes');
const roadmapRouter = require('./routes/roadmap.routes');
const dashboardRouter = require('./routes/dashboard.routes');

// Register routes
app.use('/api/auth', authRouter);
app.use('/api/resume', resumeRouter);
app.use('/api/job-match', jobMatchRouter);
app.use('/api/interview', interviewRouter);
app.use('/api/mock', mockRouter);
app.use('/api/roadmap', roadmapRouter);
app.use('/api/dashboard', dashboardRouter);

// Global error handler
app.use((err, req, res, next) => {
    console.error("PrepAI Server Error:", err);
    res.status(err.status || 500).json({
        message: err.message || "Internal server error"
    });
});

module.exports = app;
