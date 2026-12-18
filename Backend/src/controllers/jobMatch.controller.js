const jobMatchModel = require("../models/jobMatch.model");
const resumeAnalysisModel = require("../models/resumeAnalysis.model");
const { extractTextFromFile } = require("../services/document.service");
const { analyzeJobMatch } = require("../services/ai.service");

async function analyzeJobMatchController(req, res) {
    try {
        const { jobDescription, targetRole, resumeSnippet } = req.body;

        if (!jobDescription || !jobDescription.trim()) {
            return res.status(400).json({
                success: false,
                message: "Target job description is required."
            });
        }

        let candidateResumeText = (resumeSnippet || "").trim();

        // If file was attached, extract it
        if (req.file) {
            candidateResumeText = await extractTextFromFile(req.file);
        } else if (!candidateResumeText) {
            // Check if user has a previous analyzed resume on record
            const latestResume = await resumeAnalysisModel.findOne({ user: req.user.id })
                .sort({ createdAt: -1 });
            if (latestResume) {
                candidateResumeText = latestResume.extractedText;
            }
        }

        const matchAnalysis = await analyzeJobMatch({
            jobDescription: jobDescription.trim(),
            resumeText: candidateResumeText,
            targetRole: targetRole || "Software Engineer"
        });

        const record = await jobMatchModel.create({
            user: req.user.id,
            jobTitle: matchAnalysis.roleTitle || targetRole || "Target Position",
            jobDescription: jobDescription.trim(),
            resumeSnippet: candidateResumeText.slice(0, 500),
            ...matchAnalysis
        });

        res.status(201).json({
            success: true,
            message: "Job match evaluated successfully",
            match: record,
            data: record
        });
    } catch (err) {
        console.error("Error in analyzeJobMatchController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to analyze job match"
        });
    }
}

async function getJobMatchHistoryController(req, res) {
    try {
        const matches = await jobMatchModel.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Job match history fetched successfully",
            matches,
            data: matches
        });
    } catch (err) {
        console.error("Error in getJobMatchHistoryController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch job match history"
        });
    }
}

async function getJobMatchByIdController(req, res) {
    try {
        const { id } = req.params;
        const match = await jobMatchModel.findOne({
            _id: id,
            user: req.user.id
        });

        if (!match) {
            return res.status(404).json({ success: false, message: "Job match record not found" });
        }

        res.status(200).json({
            success: true,
            message: "Job match record fetched successfully",
            match,
            data: match
        });
    } catch (err) {
        console.error("Error in getJobMatchByIdController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch job match record"
        });
    }
}

async function deleteJobMatchController(req, res) {
    try {
        const { id } = req.params;
        const deleted = await jobMatchModel.findOneAndDelete({
            _id: id,
            user: req.user.id
        });

        if (!deleted) {
            return res.status(404).json({ success: false, message: "Job match record not found or already deleted" });
        }

        res.status(200).json({ success: true, message: "Job match record deleted successfully" });
    } catch (err) {
        console.error("Error in deleteJobMatchController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to delete job match"
        });
    }
}

module.exports = {
    analyzeJobMatchController,
    getJobMatchHistoryController,
    getJobMatchByIdController,
    deleteJobMatchController
};
