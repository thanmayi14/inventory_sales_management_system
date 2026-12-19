const purchaseModel = require("../models/purchaseModel");

// GET /api/purchases
async function getAllPurchases(req, res) {
  try {
    const purchases = await purchaseModel.getAllPurchases();

    return res.status(200).json({
      success: true,
      count: purchases.length,
      data: purchases,
    });
  } catch (error) {
    console.error("Get purchases error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch purchases.",
    });
  }
}

// GET /api/purchases/:id
async function getPurchaseById(req, res) {
  try {
    const purchaseId = Number(req.params.id);

    if (!Number.isSafeInteger(purchaseId) || purchaseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Purchase ID must be a positive integer.",
      });
    }

    const purchase = await purchaseModel.getPurchaseWithItems(purchaseId);

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: purchase,
    });
  } catch (error) {
    console.error("Get purchase error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch purchase.",
    });
  }
}

// POST /api/purchases
async function createPurchase(req, res) {
  try {
    const { supplier_id, purchase_date, items } = req.body || {};

    const validationError = validatePurchase({
      supplier_id,
      purchase_date,
      items,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const purchase = await purchaseModel.createPurchase({
      supplier_id: Number(supplier_id),
      purchase_date,
      items: items.map((item) => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
        cost_price: Number(item.cost_price),
      })),
    });

    return res.status(201).json({
      success: true,
      message: "Purchase recorded and stock updated successfully.",
      data: purchase,
    });
  } catch (error) {
    if (error.code === "SUPPLIER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "The selected supplier does not exist.",
      });
    }

    if (error.code === "PRODUCT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create purchase error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to record purchase.",
    });
  }
}

// Validate purchase request
function validatePurchase(purchase) {
  // Validate supplier ID
  if (
    (typeof purchase.supplier_id !== "number" &&
      typeof purchase.supplier_id !== "string") ||
    String(purchase.supplier_id).trim() === ""
  ) {
    return "A valid supplier ID is required.";
  }

  const supplierId = Number(purchase.supplier_id);

  if (!Number.isSafeInteger(supplierId) || supplierId <= 0) {
    return "A valid supplier ID is required.";
  }

  // Validate purchase date
  if (
    typeof purchase.purchase_date !== "string" ||
    !isValidDate(purchase.purchase_date)
  ) {
    return "Purchase date must be a valid date in YYYY-MM-DD format.";
  }

  // Validate purchase items
  if (!Array.isArray(purchase.items) || purchase.items.length === 0) {
    return "A purchase must contain at least one item.";
  }

  const productIds = new Set();

  for (const item of purchase.items) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return "Each purchase item must be a valid object.";
    }

    // Validate product ID
    if (
      (typeof item.product_id !== "number" &&
        typeof item.product_id !== "string") ||
      String(item.product_id).trim() === ""
    ) {
      return "Each item must have a valid product ID.";
    }

    const productId = Number(item.product_id);

    if (!Number.isSafeInteger(productId) || productId <= 0) {
      return "Each item must have a valid product ID.";
    }

    // Prevent duplicate products
    if (productIds.has(productId)) {
      return "Each product may appear only once per purchase. Combine duplicate items.";
    }

    productIds.add(productId);

    // Validate quantity
    if (
      (typeof item.quantity !== "number" &&
        typeof item.quantity !== "string") ||
      String(item.quantity).trim() === ""
    ) {
      return "Each item quantity must be a positive integer.";
    }

    const quantity = Number(item.quantity);

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      return "Each item quantity must be a positive integer.";
    }

    // Validate cost price input
    if (
      (typeof item.cost_price !== "number" &&
        typeof item.cost_price !== "string") ||
      String(item.cost_price).trim() === ""
    ) {
      return "Each item cost price must be a valid number.";
    }

    const costPriceText = String(item.cost_price).trim();

    if (!/^\d+(\.\d{1,2})?$/.test(costPriceText)) {
      return "Cost prices must be non-negative amounts with up to two decimal places.";
    }

    const costPrice = Number(costPriceText);

    if (!Number.isFinite(costPrice) || costPrice < 0) {
      return "Each item cost price must be a non-negative number.";
    }

    // Prevent unsupported subtotal values
    if (!Number.isFinite(quantity * costPrice)) {
      return "Purchase item total is outside the supported range.";
    }
  }

  return null;
}

// Validate YYYY-MM-DD without accepting impossible calendar dates
function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

module.exports = {
  getAllPurchases,
  getPurchaseById,
  createPurchase,
};