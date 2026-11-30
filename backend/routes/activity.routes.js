import express from "express";
import {
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  addParticipant,
} from "../controllers/activity.controller.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import {
  validateCreateActivity,
  validateUpdateActivity,
  validateActivityId,
  validateParticipantParams,
} from "../middleware/validate.activity.js";

const router = express.Router();

router.use(verifyToken);

router.get("/", getActivities);
router.post("/", validateCreateActivity, createActivity);
router.put("/:id", validateUpdateActivity, updateActivity);
router.delete("/:id", validateActivityId, deleteActivity);
router.post(
  "/:activityId/participants/:memberId",
  validateParticipantParams,
  addParticipant
);

export default router;
