const express = require("express");
const router = express.Router();

const {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} = require("../controllers/customerController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Require login for every customer endpoint.
router.use(authMiddleware);

// Admins and Employees can view customers.
router.get("/", getAllCustomers);
router.get("/:id", getCustomerById);

// Admins and Employees can add or edit customers.
router.post(
  "/",
  roleMiddleware("Admin", "Employee"),
  createCustomer
);

router.put(
  "/:id",
  roleMiddleware("Admin", "Employee"),
  updateCustomer
);

// Only Admins can delete customers.
router.delete(
  "/:id",
  roleMiddleware("Admin"),
  deleteCustomer
);

module.exports = router;