const userModel = require("../models/user.model");
const interviewReportModel = require("../models/interviewReport.model");
const resumeAnalysisModel = require("../models/resumeAnalysis.model");
const jobMatchModel = require("../models/jobMatch.model");
const mockInterviewModel = require("../models/mockInterview.model");
const roadmapModel = require("../models/roadmap.model");

async function getDashboardStatsController(req, res) {
    try {
        const userId = req.user.id;

        // Run queries in parallel for high speed
        const [
            user,
            interviewReports,
            resumeAnalyses,
            jobMatches,
            mockSessions,
            roadmaps
        ] = await Promise.all([
            userModel.findById(userId).select("username fullName targetJobRole collegeName technicalSkills"),
            interviewReportModel.find({ user: userId }).sort({ createdAt: -1 }),
            resumeAnalysisModel.find({ user: userId }).sort({ createdAt: -1 }),
            jobMatchModel.find({ user: userId }).sort({ createdAt: -1 }),
            mockInterviewModel.find({ user: userId }).sort({ createdAt: -1 }),
            roadmapModel.find({ user: userId }).sort({ createdAt: -1 })
        ]);

        // 1. Total interview sessions (Prep reports + Mock interview sessions)
        const totalInterviewSessions = (interviewReports.length || 0) + (mockSessions.length || 0);

        // 2. Latest & Average Resume ATS score
        const latestResume = resumeAnalyses[0];
        const resumeAnalysisScore = latestResume ? latestResume.atsScore : null;

        // 3. Latest Job-Resume match score
        const latestJobMatch = jobMatches[0];
        const latestReport = interviewReports[0];
        let jobMatchScore = null;
        if (latestJobMatch) {
            jobMatchScore = latestJobMatch.matchScore;
        } else if (latestReport) {
            jobMatchScore = latestReport.matchScore;
        }

        // 4. Mock Interview Performance
        const completedMocks = mockSessions.filter(s => s.status === "completed" && s.finalReport?.overallScore > 0);
        let mockAverageScore = 0;
        if (completedMocks.length > 0) {
            const sum = completedMocks.reduce((acc, curr) => acc + (curr.finalReport?.overallScore || 0), 0);
            mockAverageScore = Math.round(sum / completedMocks.length);
        }

        // 5. Skills to improve (Aggregate across latest resume weaknesses, skill gaps, and mock areas)
        const skillsSet = new Set();
        interviewReports.slice(0, 3).forEach(r => {
            (r.skillGaps || []).forEach(sg => {
                if (sg.skill) skillsSet.add(sg.skill);
            });
        });
        if (latestResume && latestResume.missingSkills) {
            latestResume.missingSkills.forEach(s => skillsSet.add(s));
        }
        if (completedMocks[0]?.finalReport?.areasToImprove) {
            completedMocks[0].finalReport.areasToImprove.forEach(s => skillsSet.add(s));
        }
        const skillsToImprove = Array.from(skillsSet).slice(0, 6);

        // 6. Overall Learning Progress (%)
        let learningProgress = 0;
        if (roadmaps.length > 0) {
            const totalProg = roadmaps.reduce((acc, r) => acc + (r.overallProgress || 0), 0);
            learningProgress = Math.round(totalProg / roadmaps.length);
        }

        // 7. Recent activities timeline (Combined and sorted chronologically)
        const activities = [];

        interviewReports.forEach(r => {
            activities.push({
                id: r._id,
                type: "interview-prep",
                title: `Interview Prep: ${r.title || 'Target Role'}`,
                subtitle: `${(r.technicalQuestions || []).length} Tech & ${(r.behavioralQuestions || []).length} Behavioral questions`,
                score: r.matchScore,
                date: r.createdAt,
                link: `/interview/${r._id}`
            });
        });

        resumeAnalyses.forEach(ra => {
            activities.push({
                id: ra._id,
                type: "resume-analysis",
                title: `Resume ATS Audit: ${ra.fileName}`,
                subtitle: `ATS Compatibility Score: ${ra.atsScore}%`,
                score: ra.atsScore,
                date: ra.createdAt,
                link: `/resume-analyzer?id=${ra._id}`
            });
        });

        jobMatches.forEach(jm => {
            activities.push({
                id: jm._id,
                type: "job-match",
                title: `Job Match Analysis: ${jm.jobTitle}`,
                subtitle: `Match Rating: ${jm.matchScore}%`,
                score: jm.matchScore,
                date: jm.createdAt,
                link: `/job-match?id=${jm._id}`
            });
        });

        mockSessions.forEach(ms => {
            activities.push({
                id: ms._id,
                type: "mock-interview",
                title: `Mock Interview: ${ms.jobRole} (${ms.interviewType})`,
                subtitle: ms.status === "completed"
                    ? `Completed • Score: ${ms.finalReport?.overallScore || 0}%`
                    : `In Progress • ${ms.currentQuestionIndex}/${ms.questions.length} answered`,
                score: ms.finalReport?.overallScore || 0,
                date: ms.createdAt,
                link: `/mock-interview/${ms._id}`
            });
        });

        roadmaps.forEach(rm => {
            activities.push({
                id: rm._id,
                type: "roadmap",
                title: `Roadmap: ${rm.title}`,
                subtitle: `Progress: ${rm.overallProgress}%`,
                score: rm.overallProgress,
                date: rm.createdAt,
                link: `/roadmap?id=${rm._id}`
            });
        });

        // Sort descending by date
        activities.sort((a, b) => new Date(b.date) - new Date(a.date));
        const recentActivities = activities.slice(0, 8);

        // 8. Preparation Progress Breakdown (for charting and visual stats)
        const weeklyActivityCount = activities.filter(a => {
            const diffDays = (new Date() - new Date(a.date)) / (1000 * 60 * 60 * 24);
            return diffDays <= 7;
        }).length;

        res.status(200).json({
            message: "Dashboard analytics retrieved successfully",
            stats: {
                studentName: user?.fullName || user?.username || "Student",
                targetJobRole: user?.targetJobRole || "Full Stack Developer",
                collegeName: user?.collegeName || "",
                totalInterviewSessions,
                resumeAnalysisScore,
                jobMatchScore,
                mockPerformance: {
                    averageScore: mockAverageScore,
                    completedCount: completedMocks.length,
                    totalStarted: mockSessions.length
                },
                skillsToImprove,
                learningProgress,
                weeklyActivityCount,
                counts: {
                    resumes: resumeAnalyses.length,
                    jobMatches: jobMatches.length,
                    prepDossiers: interviewReports.length,
                    mockInterviews: mockSessions.length,
                    roadmaps: roadmaps.length
                },
                recentActivities
            }
        });
    } catch (err) {
        console.error("Error in getDashboardStatsController:", err);
        res.status(500).json({
            message: err.message || "Failed to retrieve dashboard statistics"
        });
    }
}

module.exports = { getDashboardStatsController };
