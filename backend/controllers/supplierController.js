const supplierModel = require("../models/supplierModel");

// GET /api/suppliers
async function getAllSuppliers(req, res) {
  try {
    const suppliers = await supplierModel.getAllSuppliers();

    return res.status(200).json({
      success: true,
      count: suppliers.length,
      data: suppliers,
    });
  } catch (error) {
    console.error("Get suppliers error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch suppliers.",
    });
  }
}

// GET /api/suppliers/:id
async function getSupplierById(req, res) {
  try {
    const supplierId = Number(req.params.id);

    if (!Number.isInteger(supplierId) || supplierId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Supplier ID must be a positive integer.",
      });
    }

    const supplier = await supplierModel.getSupplierById(supplierId);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    console.error("Get supplier error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch supplier.",
    });
  }
}

// POST /api/suppliers
async function createSupplier(req, res) {
  try {
    const {
      supplier_name,
      contact_person,
      email,
      phone,
      address,
      status,
    } = req.body;

    if (
      typeof supplier_name !== "string" ||
      !supplier_name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Supplier name is required.",
      });
    }

    if (
      email !== undefined &&
      email !== null &&
      (typeof email !== "string" ||
        (email.trim() !== "" &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (
      status !== undefined &&
      !["Active", "Inactive"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive.",
      });
    }

    const supplier = await supplierModel.createSupplier({
      supplier_name: supplier_name.trim(),
      contact_person: cleanOptionalText(contact_person),
      email: cleanEmail(email),
      phone: cleanOptionalText(phone),
      address: cleanOptionalText(address),
      status: status ?? "Active",
    });

    return res.status(201).json({
      success: true,
      message: "Supplier created successfully.",
      data: supplier,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "That supplier email is already in use.",
      });
    }

    console.error("Create supplier error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create supplier.",
    });
  }
}

// PUT /api/suppliers/:id
async function updateSupplier(req, res) {
  try {
    const supplierId = Number(req.params.id);

    if (!Number.isInteger(supplierId) || supplierId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Supplier ID must be a positive integer.",
      });
    }

    const {
      supplier_name,
      contact_person,
      email,
      phone,
      address,
      status,
    } = req.body;

    if (
      typeof supplier_name !== "string" ||
      !supplier_name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Supplier name is required.",
      });
    }

    if (
      email !== undefined &&
      email !== null &&
      (typeof email !== "string" ||
        (email.trim() !== "" &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive.",
      });
    }

    const supplier = await supplierModel.updateSupplier(supplierId, {
      supplier_name: supplier_name.trim(),
      contact_person: cleanOptionalText(contact_person),
      email: cleanEmail(email),
      phone: cleanOptionalText(phone),
      address: cleanOptionalText(address),
      status,
    });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Supplier updated successfully.",
      data: supplier,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "That supplier email is already in use.",
      });
    }

    console.error("Update supplier error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update supplier.",
    });
  }
}

// DELETE /api/suppliers/:id
async function deleteSupplier(req, res) {
  try {
    const supplierId = Number(req.params.id);

    if (!Number.isInteger(supplierId) || supplierId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Supplier ID must be a positive integer.",
      });
    }

    const deleted = await supplierModel.deleteSupplier(supplierId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Supplier deleted successfully.",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        success: false,
        message:
          "This supplier is linked to existing purchases or products and cannot be deleted.",
      });
    }

    console.error("Delete supplier error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete supplier.",
    });
  }
}

// Helpers for optional fields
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
  getAllSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
};