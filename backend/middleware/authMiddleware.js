const { verifyToken } = require("../utils/jwt");
const userModel = require("../models/userModel");

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Please log in.",
      });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token is missing.",
      });
    }

    const decoded = verifyToken(token);

    if (!decoded.user_id) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    const user = await userModel.getUserById(decoded.user_id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Account not found. Please log in again.",
      });
    }

    if (user.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    if (user.role !== decoded.role) {
      return res.status(401).json({
        success: false,
        message: "Your permissions have changed. Please log in again.",
      });
    }

    // Reject tokens issued before a password change or revocation.
    const currentVersion = Number(user.token_version ?? 0);
    const tokenVersion = decoded.token_version;

    if (
      !Number.isInteger(currentVersion) ||
      !Number.isInteger(tokenVersion) ||
      tokenVersion !== currentVersion
    ) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
      });
    }

    req.user = {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
    };

    return next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please log in again.",
      });
    }

    console.error("Authentication error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Authentication failed.",
    });
  }
}

module.exports = authMiddleware;