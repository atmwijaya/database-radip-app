import { Router } from "express";
import {
  getPublicStats,
  getPublicFilters,
  getPublicSuggestions,
  searchPublicMembers,
  revealMemberNim,
} from "../controllers/public.controller.js";
import {
  publicApiLimiter,
  nimRevealLimiter,
} from "../middleware/rateLimiter.js";

const router = Router();

router.get("/stats", publicApiLimiter, getPublicStats);
router.get("/filters", publicApiLimiter, getPublicFilters);
router.get("/members/suggestions", publicApiLimiter, getPublicSuggestions);
router.get("/members/search", publicApiLimiter, searchPublicMembers);
router.get("/members/:id/nim", nimRevealLimiter, revealMemberNim);

export default router;
