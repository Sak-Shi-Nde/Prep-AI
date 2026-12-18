const mongoose = require("mongoose");

const resumeAnalysisSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    fileName: {
        type: String,
        default: "resume.pdf"
    },
    fileType: {
        type: String,
        default: "pdf"
    },
    extractedText: {
        type: String,
        required: true
    },
    atsScore: {
        type: Number,
        min: 0,
        max: 100,
        required: true
    },
    candidateName: {
        type: String,
        default: "Candidate Profile"
    },
    targetRole: {
        type: String,
        default: "Software Engineer"
    },
    summary: {
        type: String,
        default: ""
    },
    candidateInfo: {
        name: { type: String, default: "" },
        email: { type: String, default: "" },
        phone: { type: String, default: "" },
        education: [{ type: String }],
        experience: [{ type: String }],
        projects: [{ type: String }],
        skills: [{ type: String }]
    },
    extractedDetails: {
        type: Object,
        default: {}
    },
    structuredResume: {
        type: Object,
        default: {}
    },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    suggestedImprovements: [{ type: String }],
    missingSkills: [{ type: String }],
    improvedBulletPoints: [{
        original: { type: String },
        improved: { type: String },
        reason: { type: String }
    }],
    improvedResumeHtml: {
        type: String,
        default: ""
    }
}, {
    timestamps: true,
    strict: false
});

const resumeAnalysisModel = mongoose.model("ResumeAnalysis", resumeAnalysisSchema);

module.exports = resumeAnalysisModel;
