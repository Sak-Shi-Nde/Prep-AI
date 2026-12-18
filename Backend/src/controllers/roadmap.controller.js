const roadmapModel = require("../models/roadmap.model");
const { generateLearningRoadmap } = require("../services/ai.service");

async function generateRoadmapController(req, res) {
    try {
        const { targetRole, missingSkills, currentLevel, durationDays } = req.body;

        if (!targetRole || !targetRole.trim()) {
            return res.status(400).json({
                success: false,
                message: "Target role is required to generate a learning roadmap."
            });
        }

        const skillsArray = Array.isArray(missingSkills)
            ? missingSkills
            : (missingSkills ? String(missingSkills).split(",").map(s => s.trim()).filter(Boolean) : []);

        const roadmapData = await generateLearningRoadmap({
            targetRole: targetRole.trim(),
            missingSkills: skillsArray,
            currentLevel: currentLevel || "Student / Early Career"
        });

        // Add task IDs and completion state
        const formattedDailyTasks = (roadmapData.dailySchedule || roadmapData.dailyTasks || []).map((day, dIdx) => ({
            day: day.day || dIdx + 1,
            focus: day.focus || "Core Skills",
            tasks: (day.tasks || []).map((t, tIdx) => ({
                taskId: `day-${dIdx + 1}-task-${tIdx + 1}`,
                taskText: typeof t === 'string' ? t : (t.title || t.taskText || "Task"),
                completed: false
            }))
        }));

        const formattedWeeklyGoals = (roadmapData.weeklyGoals || []).map((g, wIdx) => ({
            week: g.week || wIdx + 1,
            goal: typeof g === 'string' ? g : (g.goal || "Milestone"),
            completed: false
        }));

        const formattedPracticeQuestions = (roadmapData.practiceQuestions || []).map(q => ({
            question: typeof q === 'string' ? q : q.question,
            topic: q.topic || "Core Concept",
            completed: false
        }));

        const record = await roadmapModel.create({
            user: req.user.id,
            title: roadmapData.title || `${targetRole.trim()} Preparation Roadmap`,
            targetRole: targetRole.trim(),
            overallProgress: 0,
            missingSkills: roadmapData.missingSkills || skillsArray,
            topics: roadmapData.topics || [],
            dailyTasks: formattedDailyTasks,
            weeklyGoals: formattedWeeklyGoals,
            practiceQuestions: formattedPracticeQuestions
        });

        res.status(201).json({
            success: true,
            message: "Learning roadmap generated successfully",
            roadmap: record,
            data: record
        });
    } catch (err) {
        console.error("Error in generateRoadmapController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to generate learning roadmap"
        });
    }
}

async function getRoadmapsController(req, res) {
    try {
        const roadmaps = await roadmapModel.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Roadmaps retrieved successfully",
            roadmaps,
            data: roadmaps
        });
    } catch (err) {
        console.error("Error in getRoadmapsController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch roadmaps"
        });
    }
}

async function getRoadmapByIdController(req, res) {
    try {
        const { id } = req.params;
        const roadmap = await roadmapModel.findOne({
            _id: id,
            user: req.user.id
        });

        if (!roadmap) {
            return res.status(404).json({
                success: false,
                message: "Roadmap not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Roadmap retrieved successfully",
            roadmap,
            data: roadmap
        });
    } catch (err) {
        console.error("Error in getRoadmapByIdController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch roadmap"
        });
    }
}

async function toggleRoadmapTaskController(req, res) {
    try {
        const { id } = req.params;
        const { type, dayIndex, taskIndex, itemIndex, day, taskId } = req.body;

        const roadmap = await roadmapModel.findOne({
            _id: id,
            user: req.user.id
        });

        if (!roadmap) {
            return res.status(404).json({ success: false, message: "Roadmap not found" });
        }

        // Support matching by day number and taskIndex
        if (day !== undefined && taskIndex !== undefined) {
            const targetDay = roadmap.dailyTasks.find(d => d.day === Number(day));
            if (targetDay && targetDay.tasks[taskIndex]) {
                targetDay.tasks[taskIndex].completed = !targetDay.tasks[taskIndex].completed;
            }
        } else if (dayIndex !== undefined && taskIndex !== undefined) {
            const task = roadmap.dailyTasks[dayIndex]?.tasks[taskIndex];
            if (task) {
                task.completed = !task.completed;
            }
        } else if (taskId) {
            for (const d of roadmap.dailyTasks) {
                const t = d.tasks.find(tk => tk.taskId === taskId);
                if (t) {
                    t.completed = !t.completed;
                    break;
                }
            }
        } else if (type === "weeklyGoal" && itemIndex !== undefined) {
            const goal = roadmap.weeklyGoals[itemIndex];
            if (goal) {
                goal.completed = !goal.completed;
            }
        } else if (type === "practiceQuestion" && itemIndex !== undefined) {
            const question = roadmap.practiceQuestions[itemIndex];
            if (question) {
                question.completed = !question.completed;
            }
        }

        // Calculate total tasks and completed tasks for overall progress
        let totalItems = 0;
        let completedItems = 0;

        (roadmap.dailyTasks || []).forEach(d => {
            (d.tasks || []).forEach(t => {
                totalItems++;
                if (t.completed) completedItems++;
            });
        });

        (roadmap.weeklyGoals || []).forEach(g => {
            totalItems++;
            if (g.completed) completedItems++;
        });

        (roadmap.practiceQuestions || []).forEach(q => {
            totalItems++;
            if (q.completed) completedItems++;
        });

        roadmap.overallProgress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

        await roadmap.save();

        res.status(200).json({
            success: true,
            message: "Task status updated",
            roadmap,
            data: roadmap
        });
    } catch (err) {
        console.error("Error in toggleRoadmapTaskController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to update task status"
        });
    }
}

async function deleteRoadmapController(req, res) {
    try {
        const { id } = req.params;
        const deleted = await roadmapModel.findOneAndDelete({
            _id: id,
            user: req.user.id
        });

        if (!deleted) {
            return res.status(404).json({ success: false, message: "Roadmap not found or already deleted" });
        }

        res.status(200).json({ success: true, message: "Roadmap deleted successfully" });
    } catch (err) {
        console.error("Error in deleteRoadmapController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to delete roadmap"
        });
    }
}

module.exports = {
    generateRoadmapController,
    getRoadmapsController,
    getRoadmapByIdController,
    toggleRoadmapTaskController,
    deleteRoadmapController
};
