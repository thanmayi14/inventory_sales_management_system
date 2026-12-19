const customerModel = require("../models/customerModel");

// GET /api/customers
async function getAllCustomers(req, res) {
  try {
    const customers = await customerModel.getAllCustomers();

    return res.status(200).json({
      success: true,
      count: customers.length,
      data: customers,
    });
  } catch (error) {
    console.error("Get customers error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers.",
    });
  }
}

// GET /api/customers/:id
async function getCustomerById(req, res) {
  try {
    const customerId = Number(req.params.id);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Customer ID must be a positive integer.",
      });
    }

    const customer = await customerModel.getCustomerById(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    console.error("Get customer error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customer.",
    });
  }
}

// POST /api/customers
async function createCustomer(req, res) {
  try {
    const { customer_name, email, phone, address } = req.body;

    const validationError = validateCustomer({
      customer_name,
      email,
      phone,
      address,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const customer = await customerModel.createCustomer({
      customer_name: customer_name.trim(),
      email: cleanEmail(email),
      phone: cleanOptionalText(phone),
      address: cleanOptionalText(address),
    });

    return res.status(201).json({
      success: true,
      message: "Customer created successfully.",
      data: customer,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "A customer with this email already exists.",
      });
    }

    console.error("Create customer error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create customer.",
    });
  }
}

// PUT /api/customers/:id
async function updateCustomer(req, res) {
  try {
    const customerId = Number(req.params.id);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Customer ID must be a positive integer.",
      });
    }

    const { customer_name, email, phone, address } = req.body;

    const validationError = validateCustomer({
      customer_name,
      email,
      phone,
      address,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const customer = await customerModel.updateCustomer(customerId, {
      customer_name: customer_name.trim(),
      email: cleanEmail(email),
      phone: cleanOptionalText(phone),
      address: cleanOptionalText(address),
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully.",
      data: customer,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "A customer with this email already exists.",
      });
    }

    console.error("Update customer error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update customer.",
    });
  }
}

// DELETE /api/customers/:id
async function deleteCustomer(req, res) {
  try {
    const customerId = Number(req.params.id);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Customer ID must be a positive integer.",
      });
    }

    const deleted = await customerModel.deleteCustomer(customerId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully.",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        success: false,
        message:
          "This customer has existing sales records and cannot be deleted.",
      });
    }

    console.error("Delete customer error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete customer.",
    });
  }
}

// Validate customer input
function validateCustomer(customer) {
  if (
    typeof customer.customer_name !== "string" ||
    !customer.customer_name.trim()
  ) {
    return "Customer name is required.";
  }

  if (
    customer.email !== undefined &&
    customer.email !== null &&
    customer.email !== "" &&
    (typeof customer.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim()))
  ) {
    return "Please provide a valid email address.";
  }

  if (
    customer.phone !== undefined &&
    customer.phone !== null &&
    typeof customer.phone !== "string"
  ) {
    return "Phone must be text.";
  }

  if (
    customer.address !== undefined &&
    customer.address !== null &&
    typeof customer.address !== "string"
  ) {
    return "Address must be text.";
  }

  return null;
}

function cleanOptionalText(value) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  return value.trim();
}

function cleanEmail(value) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  return value.trim().toLowerCase();
}

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};