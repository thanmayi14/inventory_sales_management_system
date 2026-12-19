const express = require("express");
const router = express.Router();

const {
  getSalesSummary,
  getMonthlySalesPurchases,
  getTopSellingProducts,
  getLowStockProducts,
} = require("../controllers/reportController");

const authMiddleware = require("../middleware/authMiddleware");

// All reports require a valid login.
router.use(authMiddleware);

router.get("/sales-summary", getSalesSummary);
router.get("/monthly-sales-purchases", getMonthlySalesPurchases);
router.get("/top-selling-products", getTopSellingProducts);
router.get("/low-stock", getLowStockProducts);

module.exports = router;