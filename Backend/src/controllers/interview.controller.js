const interviewReportModel = require("../models/interviewReport.model");
const { extractTextFromFile } = require("../services/document.service");
const {
    generateInterviewReport,
    generateResumePdf,
    evaluateSingleAnswer
} = require("../services/ai.service");

/**
 * @description Generate comprehensive interview strategy dossier
 */
async function generateInterViewReportController(req, res) {
    try {
        const { selfDescription, jobDescription } = req.body;

        if (!jobDescription || !jobDescription.trim()) {
            return res.status(400).json({
                success: false,
                message: "Target Job Description is required."
            });
        }

        let resumeText = "";

        if (req.file) {
            try {
                resumeText = await extractTextFromFile(req.file);
            } catch (fileErr) {
                console.error("File text extraction error:", fileErr);
                return res.status(400).json({
                    success: false,
                    message: fileErr.message || "Could not read the uploaded resume file."
                });
            }
        }

        const trimmedSelfDesc = (selfDescription || "").trim();

        const interViewReportByAi = await generateInterviewReport({
            resume: resumeText,
            selfDescription: trimmedSelfDesc,
            jobDescription: jobDescription.trim()
        });

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription: trimmedSelfDesc,
            jobDescription: jobDescription.trim(),
            ...interViewReportByAi
        });

        res.status(201).json({
            success: true,
            message: "Interview strategy report generated successfully.",
            interviewReport,
            report: interviewReport,
            data: interviewReport
        });
    } catch (err) {
        console.error("Error in generateInterViewReportController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to generate interview report."
        });
    }
}

/**
 * @description Get interview report by ID
 */
async function getInterviewReportByIdController(req, res) {
    try {
        const { interviewId } = req.params;

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        });

        if (!interviewReport) {
            return res.status(404).json({
                success: false,
                message: "Interview report not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Interview report fetched successfully.",
            interviewReport,
            report: interviewReport,
            data: interviewReport
        });
    } catch (err) {
        console.error("Error in getInterviewReportByIdController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch interview report."
        });
    }
}

/**
 * @description Get all interview reports of logged in user
 */
async function getAllInterviewReportsController(req, res) {
    try {
        const interviewReports = await interviewReportModel.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Interview reports fetched successfully.",
            interviewReports,
            reports: interviewReports,
            data: interviewReports
        });
    } catch (err) {
        console.error("Error in getAllInterviewReportsController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch interview reports."
        });
    }
}

/**
 * @description Submit student answer to a specific question & get AI evaluation
 */
async function evaluateQuestionAnswerController(req, res) {
    try {
        const { interviewId } = req.params;
        const {
            question,
            category,
            studentAnswer,
            userAnswer,
            expectedAnswer,
            questionIndex,
            questionType
        } = req.body;

        const answerText = (studentAnswer || userAnswer || "").trim();

        if (!question || !answerText) {
            return res.status(400).json({
                success: false,
                message: "Question and student answer are required."
            });
        }

        const report = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        });

        if (!report) {
            return res.status(404).json({ success: false, message: "Report not found" });
        }

        const evaluation = await evaluateSingleAnswer({
            question,
            category: category || questionType || "Technical",
            studentAnswer: answerText,
            expectedAnswer: expectedAnswer || ""
        });

        // If question index and type provided, save submission onto the question in MongoDB
        const listName = `${questionType || category || "technical"}Questions`;
        if (report[listName] && !isNaN(questionIndex) && report[listName][questionIndex]) {
            report[listName][questionIndex].userSubmission = {
                answer: answerText,
                score: evaluation.overallScore,
                feedback: evaluation.feedback,
                evaluatedAt: new Date()
            };
            await report.save();
        }

        res.status(200).json({
            success: true,
            message: "Answer evaluated successfully",
            evaluation,
            data: {
                answer: answerText,
                score: evaluation.overallScore,
                feedback: evaluation.feedback,
                evaluatedAt: new Date()
            }
        });
    } catch (err) {
        console.error("Error in evaluateQuestionAnswerController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to evaluate answer"
        });
    }
}

/**
 * @description Delete an interview report
 */
async function deleteInterviewReportController(req, res) {
    try {
        const { interviewId } = req.params;

        const deleted = await interviewReportModel.findOneAndDelete({
            _id: interviewId,
            user: req.user.id
        });

        if (!deleted) {
            return res.status(404).json({ success: false, message: "Report not found or already deleted" });
        }

        res.status(200).json({ success: true, message: "Interview report deleted successfully" });
    } catch (err) {
        console.error("Error in deleteInterviewReportController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to delete report"
        });
    }
}

/**
 * @description Generate & stream PDF resume based on interview report
 */
async function generateResumePdfController(req, res) {
    try {
        const { interviewReportId } = req.params;

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewReportId,
            user: req.user.id
        });

        if (!interviewReport) {
            return res.status(404).json({
                success: false,
                message: "Interview report not found."
            });
        }

        const pdfBuffer = await generateResumePdf({
            resume: interviewReport.resume,
            selfDescription: interviewReport.selfDescription,
            jobDescription: interviewReport.jobDescription
        });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename=PrepAI_Resume_${interviewReportId}.pdf`);
        res.send(pdfBuffer);
    } catch (err) {
        console.error("Error in generateResumePdfController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to generate resume PDF."
        });
    }
}

module.exports = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    evaluateQuestionAnswerController,
    deleteInterviewReportController,
    generateResumePdfController
};
