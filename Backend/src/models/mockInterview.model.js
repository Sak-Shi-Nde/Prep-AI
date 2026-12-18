const mongoose = require("mongoose");

const mockQuestionSchema = new mongoose.Schema({
    questionNumber: { type: Number, required: true },
    question: { type: String, required: true },
    category: { type: String, default: "Technical" },
    difficulty: { type: String, default: "Mid" },
    expectedAnswer: { type: String, default: "" },
    studentAnswer: { type: String, default: "" },
    evaluation: {
        technicalScore: { type: Number, default: 0 },
        communicationScore: { type: Number, default: 0 },
        clarityScore: { type: Number, default: 0 },
        relevanceScore: { type: Number, default: 0 },
        overallScore: { type: Number, default: 0 },
        feedback: { type: String, default: "" },
        strengths: { type: String, default: "" },
        improvementTip: { type: String, default: "" }
    }
}, { _id: false });

const mockInterviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    jobRole: {
        type: String,
        required: true
    },
    interviewType: {
        type: String,
        enum: ["Technical", "HR", "Mixed"],
        default: "Mixed"
    },
    difficulty: {
        type: String,
        enum: ["Junior", "Mid", "Senior"],
        default: "Mid"
    },
    status: {
        type: String,
        enum: ["in-progress", "completed"],
        default: "in-progress"
    },
    questions: [mockQuestionSchema],
    currentQuestionIndex: {
        type: Number,
        default: 0
    },
    finalReport: {
        overallScore: { type: Number, default: 0 },
        summary: { type: String, default: "" },
        topStrengths: [{ type: String }],
        areasToImprove: [{ type: String }],
        recommendedActionPlan: [{ type: String }]
    }
}, {
    timestamps: true
});

const mockInterviewModel = mongoose.model("MockInterview", mockInterviewSchema);

module.exports = mockInterviewModel;
