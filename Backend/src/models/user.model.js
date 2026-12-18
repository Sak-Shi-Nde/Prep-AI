const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: true,
        required: [true, "Username is required"],
        trim: true
    },
    email: {
        type: String,
        unique: true,
        required: [true, "Email is required"],
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    fullName: {
        type: String,
        default: ""
    },
    collegeName: {
        type: String,
        default: ""
    },
    graduationYear: {
        type: String,
        default: ""
    },
    education: {
        type: String,
        default: ""
    },
    technicalSkills: {
        type: [String],
        default: []
    },
    careerInterests: {
        type: [String],
        default: []
    },
    targetJobRole: {
        type: String,
        default: "Full Stack Developer"
    },
    avatar: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

const userModel = mongoose.model("users", userSchema);

module.exports = userModel;
