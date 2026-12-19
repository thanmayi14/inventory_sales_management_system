const productModel = require("../models/productModel");

// GET /api/products
async function getAllProducts(req, res) {
  try {
    const products = await productModel.getAllProducts();

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Get products error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products.",
    });
  }
}

// GET /api/products/:id
async function getProductById(req, res) {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Product ID must be a positive integer.",
      });
    }

    const product = await productModel.getProductById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product.",
    });
  }
}

// POST /api/products
async function createProduct(req, res) {
  try {
    const {
      product_name,
      category_id,
      supplier_id,
      sku,
      unit_price,
      stock_quantity,
      reorder_level,
      description,
      status,
    } = req.body;

    const validationError = validateProduct({
      product_name,
      category_id,
      supplier_id,
      sku,
      unit_price,
      stock_quantity: stock_quantity ?? 0,
      reorder_level: reorder_level ?? 10,
      description,
      status: status ?? "Active",
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const product = await productModel.createProduct({
      product_name: product_name.trim(),
      category_id: Number(category_id),
      supplier_id: Number(supplier_id),
      sku: sku.trim(),
      unit_price: Number(unit_price),
      stock_quantity: Number(stock_quantity ?? 0),
      reorder_level: Number(reorder_level ?? 10),
      description: cleanOptionalText(description),
      status: status ?? "Active",
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      data: product,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "A product with this SKU already exists.",
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        success: false,
        message: "The selected category or supplier does not exist.",
      });
    }

    console.error("Create product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create product.",
    });
  }
}

// PUT /api/products/:id
async function updateProduct(req, res) {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Product ID must be a positive integer.",
      });
    }

    const {
      product_name,
      category_id,
      supplier_id,
      sku,
      unit_price,
      stock_quantity,
      reorder_level,
      description,
      status,
    } = req.body;

    const validationError = validateProduct({
      product_name,
      category_id,
      supplier_id,
      sku,
      unit_price,
      stock_quantity,
      reorder_level,
      description,
      status,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const product = await productModel.updateProduct(productId, {
      product_name: product_name.trim(),
      category_id: Number(category_id),
      supplier_id: Number(supplier_id),
      sku: sku.trim(),
      unit_price: Number(unit_price),
      stock_quantity: Number(stock_quantity),
      reorder_level: Number(reorder_level),
      description: cleanOptionalText(description),
      status,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      data: product,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "A product with this SKU already exists.",
      });
    }

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        success: false,
        message: "The selected category or supplier does not exist.",
      });
    }

    console.error("Update product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update product.",
    });
  }
}

// DELETE /api/products/:id
async function deleteProduct(req, res) {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Product ID must be a positive integer.",
      });
    }

    const deleted = await productModel.deleteProduct(productId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        success: false,
        message:
          "This product is referenced by existing sales or purchases and cannot be deleted.",
      });
    }

    console.error("Delete product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product.",
    });
  }
}

// Validate product input

function validateProduct(product) {
  if (
    typeof product.product_name !== "string" ||
    !product.product_name.trim()
  ) {
    return "Product name is required.";
  }

  if (product.product_name.trim().length > 150) {
    return "Product name cannot exceed 150 characters.";
  }

  const categoryId = product.category_id;
  if (
    (typeof categoryId !== "number" && typeof categoryId !== "string") ||
    String(categoryId).trim() === "" ||
    !Number.isInteger(Number(categoryId)) ||
    Number(categoryId) <= 0
  ) {
    return "A valid category ID is required.";
  }

  const supplierId = product.supplier_id;
  if (
    (typeof supplierId !== "number" && typeof supplierId !== "string") ||
    String(supplierId).trim() === "" ||
    !Number.isInteger(Number(supplierId)) ||
    Number(supplierId) <= 0
  ) {
    return "A valid supplier ID is required.";
  }

  if (
    typeof product.sku !== "string" ||
    !product.sku.trim()
  ) {
    return "SKU is required.";
  }

  if (product.sku.trim().length > 100) {
    return "SKU cannot exceed 100 characters.";
  }

  const price = product.unit_price;

  if (
    (typeof price !== "number" && typeof price !== "string") ||
    String(price).trim() === "" ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0
  ) {
    return "Unit price must be a valid non-negative number.";
  }

  for (const field of ["stock_quantity", "reorder_level"]) {
    const value = product[field];

    if (
      (typeof value !== "number" && typeof value !== "string") ||
      String(value).trim() === "" ||
      !Number.isInteger(Number(value)) ||
      Number(value) < 0
    ) {
      return `${field.replace("_", " ")} must be a non-negative integer.`;
    }
  }

  if (
    product.description !== undefined &&
    product.description !== null &&
    typeof product.description !== "string"
  ) {
    return "Description must be text or null.";
  }

  if (
    typeof product.description === "string" &&
    product.description.length > 2000
  ) {
    return "Description cannot exceed 2000 characters.";
  }

  if (!["Active", "Inactive"].includes(product.status)) {
    return "Status must be Active or Inactive.";
  }

  return null;
}


function cleanOptionalText(value) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  return value.trim();
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};