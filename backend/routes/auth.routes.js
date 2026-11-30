import express from "express";
import { login } from "../controllers/auth.controller.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { loginLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.get("/verify", verifyToken, (req, res) => {
  res.status(200).json({
    valid: true,
    user: {
      id: req.user.user_id,
      name: req.user.name,
      email: req.user.email,
    },
    expiresIn: req.tokenPayload?.exp,
  });
});

router.post("/login", loginLimiter, login);

export default router;
