const { Router } = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const upload = require("../middlewares/file.middleware");
const jobMatchController = require("../controllers/jobMatch.controller");

const jobMatchRouter = Router();

jobMatchRouter.post(
    "/analyze",
    authMiddleware.authUser,
    upload.single("resume"),
    jobMatchController.analyzeJobMatchController
);

jobMatchRouter.get(
    "/history",
    authMiddleware.authUser,
    jobMatchController.getJobMatchHistoryController
);

jobMatchRouter.get(
    "/:id",
    authMiddleware.authUser,
    jobMatchController.getJobMatchByIdController
);

jobMatchRouter.delete(
    "/:id",
    authMiddleware.authUser,
    jobMatchController.deleteJobMatchController
);

module.exports = jobMatchRouter;
