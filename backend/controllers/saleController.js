const saleModel = require("../models/saleModel");

// Validate YYYY-MM-DD calendar dates
function isValidDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

// Get all sales
async function getAllSales(req, res) {
  try {
    const sales = await saleModel.getAllSales();

    return res.status(200).json({
      success: true,
      count: sales.length,
      data: sales
    });
  } catch (error) {
    console.error("Get sales error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve sales."
    });
  }
}

// Get one sale with its items
async function getSaleById(req, res) {
  try {
    const saleId = Number(req.params.id);

    if (!Number.isSafeInteger(saleId) || saleId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Sale ID must be a positive integer."
      });
    }

    const sale = await saleModel.getSaleWithItems(saleId);

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: "Sale not found."
      });
    }

    return res.status(200).json({
      success: true,
      data: sale
    });
  } catch (error) {
    console.error("Get sale error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve sale."
    });
  }
}

// Create a new sale
async function createSale(req, res) {
  try {
    const { customer_id, sale_date, items } = req.body || {};

    // Validate customer ID
    if (
      (typeof customer_id !== "number" &&
        typeof customer_id !== "string") ||
      String(customer_id).trim() === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid customer_id is required."
      });
    }

    const customerId = Number(customer_id);

    if (!Number.isSafeInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid customer_id is required."
      });
    }

    // Validate sale date
    if (!isValidDate(sale_date)) {
      return res.status(400).json({
        success: false,
        message: "sale_date must be a valid date in YYYY-MM-DD format."
      });
    }

    // Reject future sale dates using server's local date
    const today = new Date();

    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");

    if (sale_date > todayString) {
      return res.status(400).json({
        success: false,
        message: "Sale date cannot be in the future."
      });
    }

    // Validate sale items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "A sale must contain at least one item."
      });
    }

    const seenProductIds = new Set();
    const validatedItems = [];

    for (const item of items) {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item)
      ) {
        return res.status(400).json({
          success: false,
          message: "Each sale item must be an object."
        });
      }

      // Validate product ID
      if (
        (typeof item.product_id !== "number" &&
          typeof item.product_id !== "string") ||
        String(item.product_id).trim() === ""
      ) {
        return res.status(400).json({
          success: false,
          message: "Each item needs a valid product_id."
        });
      }

      const productId = Number(item.product_id);

      if (!Number.isSafeInteger(productId) || productId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Each item needs a valid product_id."
        });
      }

      // Prevent duplicate products
      if (seenProductIds.has(productId)) {
        return res.status(400).json({
          success: false,
          message: "Each product can appear only once per sale."
        });
      }

      seenProductIds.add(productId);

      // Validate quantity
      if (
        (typeof item.quantity !== "number" &&
          typeof item.quantity !== "string") ||
        String(item.quantity).trim() === ""
      ) {
        return res.status(400).json({
          success: false,
          message: "Item quantities must be positive integers."
        });
      }

      const quantity = Number(item.quantity);

      if (!Number.isSafeInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: "Item quantities must be positive integers."
        });
      }

      // Validate selling price
      if (
        (typeof item.selling_price !== "number" &&
          typeof item.selling_price !== "string") ||
        String(item.selling_price).trim() === ""
      ) {
        return res.status(400).json({
          success: false,
          message: "Selling price must be a valid number."
        });
      }

      const priceString = String(item.selling_price).trim();

      if (!/^\d+(\.\d{1,2})?$/.test(priceString)) {
        return res.status(400).json({
          success: false,
          message:
            "Selling prices must be non-negative amounts with up to two decimal places."
        });
      }

      const sellingPrice = Number(priceString);

      if (!Number.isFinite(sellingPrice)) {
        return res.status(400).json({
          success: false,
          message: "Selling price must be a valid number."
        });
      }

      validatedItems.push({
        product_id: productId,
        quantity,
        selling_price: sellingPrice
      });
    }

    // Create sale
    const sale = await saleModel.createSale({
      customer_id: customerId,
      sale_date,
      items: validatedItems
    });

    return res.status(201).json({
      success: true,
      message: "Sale created successfully.",
      data: sale
    });
  } catch (error) {
    if (error.code === "CUSTOMER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    if (error.code === "PRODUCT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    if (error.code === "INSUFFICIENT_STOCK") {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }

    console.error("Create sale error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create sale."
    });
  }
}

module.exports = {
  getAllSales,
  getSaleById,
  createSale
};