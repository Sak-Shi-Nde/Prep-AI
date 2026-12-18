const { Router } = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const dashboardController = require("../controllers/dashboard.controller");

const dashboardRouter = Router();

dashboardRouter.get(
    "/stats",
    authMiddleware.authUser,
    dashboardController.getDashboardStatsController
);

module.exports = dashboardRouter;
