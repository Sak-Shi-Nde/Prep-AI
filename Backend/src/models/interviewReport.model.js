const mongoose = require('mongoose');

const questionItemSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [true, "Question is required"]
    },
    intention: {
        type: String,
        default: ""
    },
    answer: {
        type: String,
        required: [true, "Answer is required"]
    },
    difficulty: {
        type: String,
        enum: ["Easy", "Medium", "Hard"],
        default: "Medium"
    },
    keyConcepts: [{ type: String }],
    followUp: {
        type: String,
        default: ""
    }
}, {
    _id: false
});

const skillGapSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: [true, "Skill is required"]
    },
    severity: {
        type: String,
        enum: ["low", "medium", "high"],
        required: [true, "Severity is required"]
    }
}, {
    _id: false
});

const preparationPlanSchema = new mongoose.Schema({
    day: {
        type: Number,
        required: [true, "Day is required"]
    },
    focus: {
        type: String,
        required: [true, "Focus is required"]
    },
    tasks: [{
        type: String,
        required: [true, "Task is required"]
    }]
});

const interviewReportSchema = new mongoose.Schema({
    jobDescription: {
        type: String,
        required: [true, "Job description is required"]
    },
    resume: {
        type: String,
        default: ""
    },
    selfDescription: {
        type: String,
        default: ""
    },
    matchScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 70
    },
    title: {
        type: String,
        required: [true, "Job title is required"]
    },
    technicalQuestions: [questionItemSchema],
    behavioralQuestions: [questionItemSchema],
    hrQuestions: [questionItemSchema],
    projectQuestions: [questionItemSchema],
    codingQuestions: [questionItemSchema],
    skillGaps: [skillGapSchema],
    preparationPlan: [preparationPlanSchema],
    userAnswers: [{
        question: String,
        studentAnswer: String,
        feedback: String,
        score: Number,
        evaluatedAt: { type: Date, default: Date.now }
    }],
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    }
}, {
    timestamps: true
});

const interviewReportModel = mongoose.model("InterviewReport", interviewReportSchema);

module.exports = interviewReportModel;
