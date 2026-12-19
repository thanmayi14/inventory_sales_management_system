const express = require("express");
const router = express.Router();

const {
  getAllSales,
  getSaleById,
  createSale,
} = require("../controllers/saleController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

// Require login for every sales endpoint.
router.use(authMiddleware);

// Admin and Employee can view sales.
router.get("/", getAllSales);
router.get("/:id", getSaleById);

// Only Admin can create sales.
router.post("/", authorizeRoles("Admin"), createSale);

module.exports = router;