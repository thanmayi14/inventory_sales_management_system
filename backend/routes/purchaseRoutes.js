const express = require("express");
const router = express.Router();

const {
  getAllPurchases,
  getPurchaseById,
  createPurchase,
} = require("../controllers/purchaseController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

// Require login for every purchase endpoint
router.use(authMiddleware);

// Admin and Employee can view purchases
router.get("/", getAllPurchases);
router.get("/:id", getPurchaseById);

// Only Admin can create purchases
router.post("/", authorizeRoles("Admin"), createPurchase);

module.exports = router;