const { Router } = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const mockController = require("../controllers/mockInterview.controller");

const mockRouter = Router();

mockRouter.post(
    "/start",
    authMiddleware.authUser,
    mockController.startMockInterviewController
);

mockRouter.post(
    "/submit-answer",
    authMiddleware.authUser,
    mockController.submitMockAnswerController
);

mockRouter.post(
    "/complete",
    authMiddleware.authUser,
    mockController.completeMockInterviewController
);

mockRouter.get(
    "/sessions",
    authMiddleware.authUser,
    mockController.getMockSessionsController
);

mockRouter.get(
    "/session/:id",
    authMiddleware.authUser,
    mockController.getMockSessionByIdController
);

mockRouter.delete(
    "/session/:id",
    authMiddleware.authUser,
    mockController.deleteMockSessionController
);

module.exports = mockRouter;
