const mongoose = require("mongoose");

const roadmapSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    title: {
        type: String,
        required: true
    },
    targetRole: {
        type: String,
        required: true
    },
    overallProgress: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    missingSkills: [{ type: String }],
    topics: [{
        name: { type: String },
        priority: { type: String, enum: ["high", "medium", "low"], default: "medium" },
        resources: [{ type: String }]
    }],
    dailyTasks: [{
        day: { type: Number },
        focus: { type: String },
        tasks: [{
            taskId: { type: String },
            taskText: { type: String },
            completed: { type: Boolean, default: false }
        }]
    }],
    weeklyGoals: [{
        week: { type: Number },
        goal: { type: String },
        completed: { type: Boolean, default: false }
    }],
    practiceQuestions: [{
        question: { type: String },
        topic: { type: String },
        completed: { type: Boolean, default: false }
    }]
}, {
    timestamps: true
});

const roadmapModel = mongoose.model("Roadmap", roadmapSchema);

module.exports = roadmapModel;
