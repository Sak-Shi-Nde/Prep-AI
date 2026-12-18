const resumeAnalysisModel = require("../models/resumeAnalysis.model");
const userModel = require("../models/user.model");
const { extractTextFromFile } = require("../services/document.service");
const { analyzeResumeContent } = require("../services/ai.service");
const { generateResumePdfBuffer } = require("../services/pdf.service");

async function analyzeResumeController(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a resume file (PDF or DOCX)."
            });
        }

        const extractedText = await extractTextFromFile(req.file);

        if (!extractedText || extractedText.length < 50) {
            return res.status(400).json({
                success: false,
                message: "Could not extract sufficient text from the file. Please ensure it is a valid text-based resume."
            });
        }

        const fileName = req.file.originalname || "resume.pdf";
        const fileType = fileName.toLowerCase().endsWith(".docx") ? "docx" : "pdf";
        const targetRoleInput = (req.body.targetRole || "").trim();

        // Fetch logged in user profile for context (college, name, target role)
        const user = await userModel.findById(req.user.id).select("-password").lean();

        const analysisResult = await analyzeResumeContent({
            resumeText: extractedText,
            fileName,
            targetRole: targetRoleInput || user?.targetJobRole || "Software Engineer",
            userProfile: user
        });

        const record = await resumeAnalysisModel.create({
            user: req.user.id,
            fileName,
            fileType,
            extractedText,
            targetRole: targetRoleInput || analysisResult.targetRole || user?.targetJobRole || "Software Engineer",
            ...analysisResult
        });

        res.status(201).json({
            success: true,
            message: "Resume analyzed successfully",
            analysis: record,
            data: record
        });
    } catch (err) {
        console.error("Error in analyzeResumeController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to analyze resume"
        });
    }
}

async function getResumeAnalysesController(req, res) {
    try {
        const analyses = await resumeAnalysisModel.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .select("-extractedText -improvedResumeHtml");

        res.status(200).json({
            success: true,
            message: "Resume analyses fetched successfully",
            analyses,
            data: analyses
        });
    } catch (err) {
        console.error("Error in getResumeAnalysesController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch resume history"
        });
    }
}

async function getResumeAnalysisByIdController(req, res) {
    try {
        const { id } = req.params;
        const analysis = await resumeAnalysisModel.findOne({
            _id: id,
            user: req.user.id
        });

        if (!analysis) {
            return res.status(404).json({
                success: false,
                message: "Resume analysis record not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Resume analysis retrieved successfully",
            analysis,
            data: analysis
        });
    } catch (err) {
        console.error("Error in getResumeAnalysisByIdController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch resume analysis"
        });
    }
}

async function deleteResumeAnalysisController(req, res) {
    try {
        const { id } = req.params;
        const deleted = await resumeAnalysisModel.findOneAndDelete({
            _id: id,
            user: req.user.id
        });

        if (!deleted) {
            return res.status(404).json({ success: false, message: "Resume analysis record not found or already deleted" });
        }

        res.status(200).json({ success: true, message: "Resume analysis deleted successfully" });
    } catch (err) {
        console.error("Error in deleteResumeAnalysisController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to delete resume analysis"
        });
    }
}

async function downloadImprovedResumePdfController(req, res) {
    try {
        const { id } = req.params;
        const analysis = await resumeAnalysisModel.findOne({
            _id: id,
            user: req.user.id
        });

        if (!analysis) {
            return res.status(404).json({ success: false, message: "Resume record not found" });
        }

        const pdfBuffer = await generateResumePdfBuffer(analysis);

        const safeFilename = (analysis.candidateName || "PrepAI").replace(/[^a-zA-Z0-9_-]/g, "_");
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="${safeFilename}_Improved_Resume.pdf"`);
        res.setHeader("Content-Length", pdfBuffer.length);
        res.send(pdfBuffer);
    } catch (err) {
        console.error("Error in downloadImprovedResumePdfController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to generate improved resume PDF"
        });
    }
}

module.exports = {
    analyzeResumeController,
    getResumeAnalysesController,
    getResumeAnalysisByIdController,
    deleteResumeAnalysisController,
    downloadImprovedResumePdfController
};
