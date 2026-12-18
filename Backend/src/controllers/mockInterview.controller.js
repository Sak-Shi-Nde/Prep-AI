const mockInterviewModel = require("../models/mockInterview.model");
const {
    generateMockInterviewQuestions,
    evaluateSingleAnswer,
    generateFinalMockReport
} = require("../services/ai.service");

async function startMockInterviewController(req, res) {
    try {
        const jobRole = (req.body.jobRole || req.body.roleTitle || req.body.targetRole || "").trim();
        const interviewType = req.body.interviewType || "Mixed";
        const difficulty = req.body.difficulty || "Junior";
        const count = Number(req.body.count || req.body.questionCount) || 5;

        if (!jobRole) {
            return res.status(400).json({
                success: false,
                message: "Target job role is required."
            });
        }

        const validTypes = ["Technical", "HR", "Mixed"];
        const validDifficulties = ["Junior", "Mid", "Senior"];

        const selectedType = validTypes.includes(interviewType) ? interviewType : "Mixed";
        const selectedDifficulty = validDifficulties.includes(difficulty) ? difficulty : "Junior";

        const generated = await generateMockInterviewQuestions({
            jobRole,
            interviewType: selectedType,
            difficulty: selectedDifficulty,
            count
        });

        const questionsFormatted = (generated.questions || []).map((q, idx) => ({
            questionNumber: idx + 1,
            question: q.question,
            category: q.category || selectedType,
            difficulty: q.difficulty || selectedDifficulty,
            expectedAnswer: q.expectedAnswer || "",
            studentAnswer: "",
            evaluation: {
                technicalScore: 0,
                communicationScore: 0,
                clarityScore: 0,
                relevanceScore: 0,
                overallScore: 0,
                feedback: "",
                strengths: "",
                improvementTip: ""
            }
        }));

        const session = await mockInterviewModel.create({
            user: req.user.id,
            jobRole,
            interviewType: selectedType,
            difficulty: selectedDifficulty,
            status: "in-progress",
            questions: questionsFormatted,
            currentQuestionIndex: 0
        });

        res.status(201).json({
            success: true,
            message: "Mock interview session started",
            sessionId: session._id,
            session,
            data: session,
            jobRole: session.jobRole,
            interviewType: session.interviewType,
            difficulty: session.difficulty,
            totalQuestions: session.questions.length,
            currentQuestion: {
                index: 0,
                questionNumber: session.questions[0]?.questionNumber || 1,
                question: session.questions[0]?.question || "Welcome to the interview. Could you please introduce yourself?",
                category: session.questions[0]?.category || selectedType,
                difficulty: session.questions[0]?.difficulty || selectedDifficulty
            }
        });
    } catch (err) {
        console.error("Error in startMockInterviewController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to start mock interview session"
        });
    }
}

async function submitMockAnswerController(req, res) {
    try {
        const { sessionId, questionIndex } = req.body;
        const studentAnswer = (req.body.studentAnswer || req.body.userAnswer || req.body.answer || "").trim();

        if (!sessionId) {
            return res.status(400).json({ success: false, message: "Session ID is required." });
        }
        if (!studentAnswer) {
            return res.status(400).json({ success: false, message: "Student answer cannot be empty." });
        }

        const session = await mockInterviewModel.findOne({
            _id: sessionId,
            user: req.user.id
        });

        if (!session) {
            return res.status(404).json({ success: false, message: "Mock interview session not found." });
        }

        const idx = Number(questionIndex);
        if (isNaN(idx) || idx < 0 || idx >= session.questions.length) {
            return res.status(400).json({ success: false, message: "Invalid question index." });
        }

        const targetQ = session.questions[idx];

        // Evaluate answer using Gemini
        const evaluation = await evaluateSingleAnswer({
            question: targetQ.question,
            category: targetQ.category,
            studentAnswer,
            expectedAnswer: targetQ.expectedAnswer
        });

        // Update record with evaluated answer and scores
        targetQ.studentAnswer = studentAnswer;
        targetQ.evaluation = evaluation;
        session.currentQuestionIndex = idx;

        await session.save();

        const hasNext = idx + 1 < session.questions.length;
        const nextQuestion = hasNext ? {
            index: idx + 1,
            questionNumber: session.questions[idx + 1].questionNumber,
            question: session.questions[idx + 1].question,
            category: session.questions[idx + 1].category,
            difficulty: session.questions[idx + 1].difficulty
        } : null;

        res.status(200).json({
            success: true,
            message: "Answer evaluated successfully",
            evaluation,
            session,
            data: session,
            hasNext,
            nextQuestion,
            currentIndex: idx
        });
    } catch (err) {
        console.error("Error in submitMockAnswerController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to evaluate answer"
        });
    }
}

async function completeMockInterviewController(req, res) {
    try {
        const { sessionId } = req.body;

        const session = await mockInterviewModel.findOne({
            _id: sessionId,
            user: req.user.id
        });

        if (!session) {
            return res.status(404).json({ success: false, message: "Mock session not found." });
        }

        // Aggregate evaluations
        const evaluations = session.questions.map(q => ({
            question: q.question,
            category: q.category,
            studentAnswer: q.studentAnswer,
            evaluation: q.evaluation
        }));

        const finalReport = await generateFinalMockReport({
            jobRole: session.jobRole,
            interviewType: session.interviewType,
            difficulty: session.difficulty,
            evaluations
        });

        session.status = "Completed";
        session.finalReport = finalReport;
        await session.save();

        res.status(200).json({
            success: true,
            message: "Mock interview completed",
            session,
            data: session
        });
    } catch (err) {
        console.error("Error in completeMockInterviewController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to finalize mock interview"
        });
    }
}

async function getMockSessionsController(req, res) {
    try {
        const sessions = await mockInterviewModel.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Mock sessions retrieved successfully",
            sessions,
            data: sessions
        });
    } catch (err) {
        console.error("Error in getMockSessionsController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch mock sessions"
        });
    }
}

async function getMockSessionByIdController(req, res) {
    try {
        const { id } = req.params;
        const session = await mockInterviewModel.findOne({
            _id: id,
            user: req.user.id
        });

        if (!session) {
            return res.status(404).json({ success: false, message: "Mock interview session not found" });
        }

        res.status(200).json({
            success: true,
            message: "Mock session retrieved successfully",
            session,
            data: session
        });
    } catch (err) {
        console.error("Error in getMockSessionByIdController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch mock session details"
        });
    }
}

async function deleteMockSessionController(req, res) {
    try {
        const { id } = req.params;
        const deleted = await mockInterviewModel.findOneAndDelete({
            _id: id,
            user: req.user.id
        });

        if (!deleted) {
            return res.status(404).json({ success: false, message: "Session not found or already deleted" });
        }

        res.status(200).json({ success: true, message: "Mock interview session deleted successfully" });
    } catch (err) {
        console.error("Error in deleteMockSessionController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to delete mock session"
        });
    }
}

module.exports = {
    startMockInterviewController,
    submitMockAnswerController,
    completeMockInterviewController,
    getMockSessionsController,
    getMockSessionByIdController,
    deleteMockSessionController
};
