const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");

const {
  login,
  getMe,
  changePassword,
  updateProfile,
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // Maximum 10 login attempts per IP per window
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again in 15 minutes.",
  },
});

router.post("/login", loginLimiter, login);
router.get("/me", authMiddleware, getMe);
router.patch("/change-password", authMiddleware, changePassword);
router.patch("/profile", authMiddleware, updateProfile);

module.exports = router;