const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  createUser,
  updateUser,
  updateUserStatus,
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Only Admins can manage users
router.get("/", authMiddleware, roleMiddleware("Admin"), getAllUsers);
router.post("/", authMiddleware, roleMiddleware("Admin"), createUser);
router.put("/:id", authMiddleware, roleMiddleware(["Admin"]), updateUser);

router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware(["Admin"]),
  updateUserStatus
);
module.exports = router;