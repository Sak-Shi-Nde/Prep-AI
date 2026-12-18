const { Router } = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const roadmapController = require("../controllers/roadmap.controller");

const roadmapRouter = Router();

roadmapRouter.post(
    "/generate",
    authMiddleware.authUser,
    roadmapController.generateRoadmapController
);

roadmapRouter.get(
    "/",
    authMiddleware.authUser,
    roadmapController.getRoadmapsController
);

roadmapRouter.get(
    "/:id",
    authMiddleware.authUser,
    roadmapController.getRoadmapByIdController
);

roadmapRouter.put(
    "/:id/toggle-task",
    authMiddleware.authUser,
    roadmapController.toggleRoadmapTaskController
);

roadmapRouter.delete(
    "/:id",
    authMiddleware.authUser,
    roadmapController.deleteRoadmapController
);

module.exports = roadmapRouter;
