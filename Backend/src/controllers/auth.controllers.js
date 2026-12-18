const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

/**
 * @name registerUserController
 * @description Register a new student user
 * @access Public
 */
async function registerUserController(req, res) {
    try {
        const { username, email, password, fullName, collegeName, targetJobRole } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide username, email and password"
            });
        }

        const isUserAlreadyExists = await userModel.findOne({
            $or: [{ username }, { email }]
        });

        if (isUserAlreadyExists) {
            return res.status(400).json({
                success: false,
                message: "Account already exists with this email address or username"
            });
        }

        const hash = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            username,
            email,
            password: hash,
            fullName: fullName || username,
            collegeName: collegeName || "",
            targetJobRole: targetJobRole || "Full Stack Developer"
        });

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        const safeUser = {
            id: user._id,
            username: user.username,
            email: user.email,
            fullName: user.fullName,
            collegeName: user.collegeName,
            targetJobRole: user.targetJobRole,
            technicalSkills: user.technicalSkills || []
        };

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: safeUser,
            data: safeUser
        });
    } catch (err) {
        console.error("Error in registerUserController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to register user"
        });
    }
}

/**
 * @name loginUserController
 * @description Login a user
 * @access Public
 */
async function loginUserController(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide both email and password"
            });
        }

        const user = await userModel.findOne({ email });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        const safeUser = {
            id: user._id,
            username: user.username,
            email: user.email,
            fullName: user.fullName || user.username,
            collegeName: user.collegeName || "",
            graduationYear: user.graduationYear,
            education: user.education || "B.Tech / B.E.",
            technicalSkills: user.technicalSkills || [],
            careerInterests: user.careerInterests || [],
            targetJobRole: user.targetJobRole || "Full Stack Developer"
        };

        res.status(200).json({
            success: true,
            message: "User logged in successfully.",
            user: safeUser,
            data: safeUser
        });
    } catch (err) {
        console.error("Error in loginUserController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to login"
        });
    }
}

/**
 * @name logoutUserController
 * @description Clear token from cookies & blacklist
 * @access Public
 */
async function logoutUserController(req, res) {
    try {
        const token = req.cookies?.token;

        if (token) {
            await tokenBlacklistModel.create({ token });
        }

        res.clearCookie("token");

        res.status(200).json({
            success: true,
            message: "User logged out successfully"
        });
    } catch (err) {
        console.error("Error in logoutUserController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to logout"
        });
    }
}

/**
 * @name getMeController
 * @description Get current logged in user and profile
 * @access Private
 */
async function getMeController(req, res) {
    try {
        const user = await userModel.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const safeUser = {
            id: user._id,
            username: user.username,
            email: user.email,
            fullName: user.fullName || user.username,
            collegeName: user.collegeName || "",
            graduationYear: user.graduationYear || "",
            education: user.education || "B.Tech / B.E.",
            technicalSkills: user.technicalSkills || [],
            careerInterests: user.careerInterests || [],
            targetJobRole: user.targetJobRole || "Full Stack Developer",
            createdAt: user.createdAt
        };

        res.status(200).json({
            success: true,
            message: "User details fetched successfully",
            user: safeUser,
            data: safeUser
        });
    } catch (err) {
        console.error("Error in getMeController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to fetch user details"
        });
    }
}

/**
 * @name updateProfileController
 * @description Update student profile details
 * @access Private
 */
async function updateProfileController(req, res) {
    try {
        const {
            fullName,
            collegeName,
            graduationYear,
            education,
            technicalSkills,
            careerInterests,
            targetJobRole
        } = req.body;

        const updateData = {};
        if (fullName !== undefined) updateData.fullName = fullName;
        if (collegeName !== undefined) updateData.collegeName = collegeName;
        if (graduationYear !== undefined) updateData.graduationYear = graduationYear;
        if (education !== undefined) updateData.education = education;
        if (targetJobRole !== undefined) updateData.targetJobRole = targetJobRole;
        if (technicalSkills !== undefined) {
            updateData.technicalSkills = Array.isArray(technicalSkills)
                ? technicalSkills
                : String(technicalSkills).split(",").map(s => s.trim()).filter(Boolean);
        }
        if (careerInterests !== undefined) {
            updateData.careerInterests = Array.isArray(careerInterests)
                ? careerInterests
                : String(careerInterests).split(",").map(s => s.trim()).filter(Boolean);
        }

        const updatedUser = await userModel.findByIdAndUpdate(
            req.user.id,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select("-password");

        const safeUser = {
            id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            fullName: updatedUser.fullName,
            collegeName: updatedUser.collegeName,
            graduationYear: updatedUser.graduationYear,
            education: updatedUser.education,
            technicalSkills: updatedUser.technicalSkills,
            careerInterests: updatedUser.careerInterests,
            targetJobRole: updatedUser.targetJobRole
        };

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: safeUser,
            data: safeUser
        });
    } catch (err) {
        console.error("Error in updateProfileController:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to update profile"
        });
    }
}

module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController,
    updateProfileController
};
