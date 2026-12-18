const mongoose = require("mongoose");

const jobMatchSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    jobTitle: {
        type: String,
        default: "Target Role"
    },
    jobDescription: {
        type: String,
        required: true
    },
    extractedRequirements: {
        skills: [{ type: String }],
        responsibilities: [{ type: String }],
        qualifications: [{ type: String }]
    },
    matchScore: {
        type: Number,
        min: 0,
        max: 100,
        required: true
    },
    matchedSkills: [{ type: String }],
    partiallyMatchedSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    recommendations: [{ type: String }],
    resumeSnippet: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

const jobMatchModel = mongoose.model("JobMatch", jobMatchSchema);

module.exports = jobMatchModel;
