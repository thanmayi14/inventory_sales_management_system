
const pool = require("../config/db");

// Get all products, including category and supplier names
async function getAllProducts() {
  const [rows] = await pool.execute(
    `SELECT
       p.product_id,
       p.product_name,
       p.category_id,
       c.category_name,
       p.supplier_id,
       s.supplier_name,
       p.sku,
       p.unit_price,
       p.stock_quantity,
       p.reorder_level,
       p.description,
       p.status
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.category_id
     LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
     ORDER BY p.product_id DESC`
  );

  return rows;
}

// Get one product by ID
async function getProductById(productId) {
  const [rows] = await pool.execute(
    `SELECT
       p.product_id,
       p.product_name,
       p.category_id,
       c.category_name,
       p.supplier_id,
       s.supplier_name,
       p.sku,
       p.unit_price,
       p.stock_quantity,
       p.reorder_level,
       p.description,
       p.status
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.category_id
     LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
     WHERE p.product_id = ?`,
    [productId]
  );

  return rows[0] || null;
}

// Create a product
async function createProduct(productData) {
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
  } = productData;

  const [result] = await pool.execute(
    `INSERT INTO products (
       product_name,
       category_id,
       supplier_id,
       sku,
       unit_price,
       stock_quantity,
       reorder_level,
       description,
       status
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      product_name,
      category_id,
      supplier_id,
      sku,
      unit_price,
      stock_quantity ?? 0,
      reorder_level ?? 10,
      description ?? null,
      status ?? "Active",
    ]
  );

  return getProductById(result.insertId);
}

// Update a product
async function updateProduct(productId, productData) {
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
  } = productData;

  const [result] = await pool.execute(
    `UPDATE products
     SET product_name = ?,
         category_id = ?,
         supplier_id = ?,
         sku = ?,
         unit_price = ?,
         stock_quantity = ?,
         reorder_level = ?,
         description = ?,
         status = ?
     WHERE product_id = ?`,
    [
      product_name,
      category_id,
      supplier_id,
      sku,
      unit_price,
      stock_quantity,
      reorder_level,
      description ?? null,
      status,
      productId,
    ]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return getProductById(productId);
}

// Delete a product
async function deleteProduct(productId) {
  const [result] = await pool.execute(
    `DELETE FROM products
     WHERE product_id = ?`,
    [productId]
  );

  return result.affectedRows > 0;
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
