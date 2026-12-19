
const pool = require("../config/db");

// Get all categories
async function getAllCategories() {
  const [rows] = await pool.execute(
    `SELECT category_id, category_name, description, status, created_at
     FROM categories
     ORDER BY category_id DESC`
  );

  return rows;
}

// Get one category by ID
async function getCategoryById(categoryId) {
  const [rows] = await pool.execute(
    `SELECT category_id, category_name, description, status, created_at
     FROM categories
     WHERE category_id = ?`,
    [categoryId]
  );

  return rows[0] || null;
}

// Create a category
async function createCategory(categoryData) {
  const { category_name, description, status } = categoryData;

  const [result] = await pool.execute(
    `INSERT INTO categories (category_name, description, status)
     VALUES (?, ?, ?)`,
    [
      category_name,
      description ?? null,
      status ?? "Active",
    ]
  );

  return getCategoryById(result.insertId);
}

// Update a category
async function updateCategory(categoryId, categoryData) {
  const { category_name, description, status } = categoryData;

  const [result] = await pool.execute(
    `UPDATE categories
     SET category_name = ?,
         description = ?,
         status = ?
     WHERE category_id = ?`,
    [category_name, description ?? null, status, categoryId]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return getCategoryById(categoryId);
}

// Delete a category
async function deleteCategory(categoryId) {
  const [result] = await pool.execute(
    `DELETE FROM categories
     WHERE category_id = ?`,
    [categoryId]
  );

  return result.affectedRows > 0;
}

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
