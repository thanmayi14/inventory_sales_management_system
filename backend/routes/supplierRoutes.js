const express = require("express");
const router = express.Router();

const {
  getAllSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require("../controllers/supplierController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// All supplier routes require login.
router.use(authMiddleware);

// Admins and Employees can view suppliers.
router.get("/", getAllSuppliers);
router.get("/:id", getSupplierById);

// Only Admins can modify suppliers.
router.post("/", roleMiddleware("Admin"), createSupplier);
router.put("/:id", roleMiddleware("Admin"), updateSupplier);
router.delete("/:id", roleMiddleware("Admin"), deleteSupplier);

module.exports = router;