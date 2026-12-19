const express = require("express");
const router = express.Router();

const {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// All category routes require login.
router.use(authMiddleware);

// Admins and Employees can view categories.
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);

// Only Admins can modify categories.
router.post("/", roleMiddleware("Admin"), createCategory);
router.put("/:id", roleMiddleware("Admin"), updateCategory);
router.delete("/:id", roleMiddleware("Admin"), deleteCategory);

module.exports = router;