const express = require("express");
const router = express.Router();

const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// All product routes require a valid login.
router.use(authMiddleware);

// Admins and Employees can view products.
router.get("/", getAllProducts);
router.get("/:id", getProductById);

// Only Admins can change the product catalogue.
router.post("/", roleMiddleware("Admin"), createProduct);
router.put("/:id", roleMiddleware("Admin"), updateProduct);
router.delete("/:id", roleMiddleware("Admin"), deleteProduct);

module.exports = router;