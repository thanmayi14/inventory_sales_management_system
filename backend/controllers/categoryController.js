const categoryModel = require("../models/categoryModel");

// GET /api/categories
async function getAllCategories(req, res) {
  try {
    const categories = await categoryModel.getAllCategories();

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error("Get categories error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch categories.",
    });
  }
}

// GET /api/categories/:id
async function getCategoryById(req, res) {
  try {
    const categoryId = Number(req.params.id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Category ID must be a positive integer.",
      });
    }

    const category = await categoryModel.getCategoryById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error("Get category error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch category.",
    });
  }
}

// POST /api/categories
async function createCategory(req, res) {
  try {
    const { category_name, description, status } = req.body;

    if (
      typeof category_name !== "string" ||
      !category_name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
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

    const category = await categoryModel.createCategory({
      category_name: category_name.trim(),
      description:
        typeof description === "string" && description.trim()
          ? description.trim()
          : null,
      status: status ?? "Active",
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }

    console.error("Create category error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to create category.",
    });
  }
}

// PUT /api/categories/:id
async function updateCategory(req, res) {
  try {
    const categoryId = Number(req.params.id);
    const { category_name, description, status } = req.body;

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Category ID must be a positive integer.",
      });
    }

    if (
      typeof category_name !== "string" ||
      !category_name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive.",
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be text or null.",
      });
    }

    const category = await categoryModel.updateCategory(categoryId, {
      category_name: category_name.trim(),
      description:
        typeof description === "string" && description.trim()
          ? description.trim()
          : null,
      status,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: category,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }

    console.error("Update category error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update category.",
    });
  }
}

// DELETE /api/categories/:id
async function deleteCategory(req, res) {
  try {
    const categoryId = Number(req.params.id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Category ID must be a positive integer.",
      });
    }

    const deleted = await categoryModel.deleteCategory(categoryId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        success: false,
        message:
          "This category is linked to existing products and cannot be deleted.",
      });
    }

    console.error("Delete category error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete category.",
    });
  }
}

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};