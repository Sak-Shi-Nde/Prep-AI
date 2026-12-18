const { Router } = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const upload = require("../middlewares/file.middleware");
const resumeController = require("../controllers/resume.controller");

const resumeRouter = Router();

resumeRouter.post(
    "/analyze",
    authMiddleware.authUser,
    upload.single("resume"),
    resumeController.analyzeResumeController
);

resumeRouter.get(
    "/history",
    authMiddleware.authUser,
    resumeController.getResumeAnalysesController
);

resumeRouter.get(
    "/:id",
    authMiddleware.authUser,
    resumeController.getResumeAnalysisByIdController
);

resumeRouter.delete(
    "/:id",
    authMiddleware.authUser,
    resumeController.deleteResumeAnalysisController
);

resumeRouter.get(
    "/:id/download-pdf",
    authMiddleware.authUser,
    resumeController.downloadImprovedResumePdfController
);

module.exports = resumeRouter;
