const pool = require("../config/db");

// Sales summary for a date range
async function getSalesSummary(startDate, endDate) {
  const [rows] = await pool.execute(
    `SELECT
       COUNT(*) AS total_sales,
       COALESCE(SUM(total_amount), 0) AS total_revenue,
       COALESCE(AVG(total_amount), 0) AS average_sale_amount
     FROM sales
     WHERE sale_date BETWEEN ? AND ?`,
    [startDate, endDate]
  );

  return rows[0];
}

// Monthly sales and purchase totals for a date range
async function getMonthlySalesPurchases(startDate, endDate) {
  const [rows] = await pool.execute(
    `SELECT
       DATE_FORMAT(sale_date, '%Y-%m') AS month,
       'sales' AS type,
       SUM(total_amount) AS total
     FROM sales
     WHERE sale_date BETWEEN ? AND ?
     GROUP BY DATE_FORMAT(sale_date, '%Y-%m')

     UNION ALL

     SELECT
       DATE_FORMAT(purchase_date, '%Y-%m') AS month,
       'purchases' AS type,
       SUM(total_amount) AS total
     FROM purchases
     WHERE purchase_date BETWEEN ? AND ?
     GROUP BY DATE_FORMAT(purchase_date, '%Y-%m')

     ORDER BY month ASC`,
    [startDate, endDate, startDate, endDate]
  );

  return rows;
}

// Top-selling products for a date range
async function getTopSellingProducts(startDate, endDate, limit = 10) {
  const [rows] = await pool.execute(
    `SELECT
       p.product_id,
       p.product_name,
       p.sku,
       SUM(si.quantity) AS total_quantity_sold,
       SUM(si.quantity * si.selling_price) AS total_revenue,
       p.stock_quantity,
       p.unit_price
     FROM sale_items si
     JOIN sales s ON si.sale_id = s.sale_id
     JOIN products p ON si.product_id = p.product_id
     WHERE s.sale_date BETWEEN ? AND ?
     GROUP BY
       p.product_id,
       p.product_name,
       p.sku,
       p.stock_quantity,
       p.unit_price
     ORDER BY total_quantity_sold DESC
     LIMIT ?`,
    [startDate, endDate, limit]
  );

  return rows;
}

// Products that need restocking
async function getLowStockProducts() {
  const [rows] = await pool.execute(
    `SELECT
       product_id,
       product_name,
       sku,
       stock_quantity,
       reorder_level
     FROM products
     WHERE stock_quantity <= reorder_level
     ORDER BY stock_quantity ASC`
  );

  return rows;
}

module.exports = {
  getSalesSummary,
  getMonthlySalesPurchases,
  getTopSellingProducts,
  getLowStockProducts,
};