const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

async function authUser(req, res, next) {
    try {
        const token = req.cookies?.token || req.headers?.authorization?.replace(/^Bearer\s+/, "");

        if (!token) {
            return res.status(401).json({
                message: "Authentication token not provided."
            });
        }

        const isTokenBlacklisted = await tokenBlacklistModel.findOne({ token });

        if (isTokenBlacklisted) {
            return res.status(401).json({
                message: "Token has expired or was invalidated. Please log in again."
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({
            message: "Invalid or expired authentication token."
        });
    }
}

module.exports = { authUser };
