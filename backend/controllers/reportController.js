const reportModel = require("../models/reportModel");

// Validate YYYY-MM-DD dates
function isValidDate(dateString) {
  if (
    typeof dateString !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return false;
  }

  const date = new Date(`${dateString}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === dateString
  );
}

// Validate report date range
function validateDateRange(startDate, endDate) {
  if (!isValidDate(startDate) || !isValidDate(endDate)) {
    return "Both startDate and endDate must be valid dates in YYYY-MM-DD format.";
  }

  if (startDate > endDate) {
    return "startDate cannot be later than endDate.";
  }

  return null;
}

// GET sales summary
async function getSalesSummary(req, res) {
  try {
    const { startDate, endDate } = req.query;

    const validationError = validateDateRange(
      startDate,
      endDate
    );

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const summary = await reportModel.getSalesSummary(
      startDate,
      endDate
    );

    return res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error("Sales summary error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate sales summary.",
    });
  }
}
async function getMonthlySalesPurchases(req, res) {
  try {
    const { startDate, endDate } = req.query;

    const validationError = validateDateRange(startDate, endDate);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const data = await reportModel.getMonthlySalesPurchases(
      startDate,
      endDate
    );

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Monthly sales/purchases report error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate monthly sales and purchases report.",
    });
  }
}
// GET top-selling products
async function getTopSellingProducts(req, res) {
  try {
    const { startDate, endDate } = req.query;

    const validationError = validateDateRange(
      startDate,
      endDate
    );

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    // Default to 10 products
    const limit = req.query.limit === undefined
      ? 10
      : Number(req.query.limit);

    if (
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "limit must be an integer between 1 and 100.",
      });
    }

    const products = await reportModel.getTopSellingProducts(
      startDate,
      endDate,
      limit
    );

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Top-selling products error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate top-selling products report.",
    });
  }
}

// GET low-stock products
async function getLowStockProducts(req, res) {
  try {
    const products = await reportModel.getLowStockProducts();

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Low-stock products error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate low-stock report.",
    });
  }
}

module.exports = {
  getSalesSummary,
  getMonthlySalesPurchases,
  getTopSellingProducts,
  getLowStockProducts,
};
