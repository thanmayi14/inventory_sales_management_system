const pool = require("../config/db");

// Get all sales with customer details
async function getAllSales() {
  const [rows] = await pool.execute(
    `SELECT
       s.sale_id,
       s.customer_id,
       c.customer_name,
       s.sale_date,
       s.total_amount
     FROM sales s
     LEFT JOIN customers c ON s.customer_id = c.customer_id
     ORDER BY s.sale_id DESC`
  );

  return rows;
}

// Get one sale
async function getSaleById(saleId) {
  const [rows] = await pool.execute(
    `SELECT
       s.sale_id,
       s.customer_id,
       c.customer_name,
       s.sale_date,
       s.total_amount
     FROM sales s
     LEFT JOIN customers c ON s.customer_id = c.customer_id
     WHERE s.sale_id = ?`,
    [saleId]
  );

  return rows[0] || null;
}

// Get items belonging to a sale
async function getSaleItems(saleId, connection = pool) {
  const [rows] = await connection.execute(
    `SELECT
       si.sale_item_id,
       si.sale_id,
       si.product_id,
       p.product_name,
       p.sku,
       si.quantity,
       si.selling_price,
       (si.quantity * si.selling_price) AS subtotal
     FROM sale_items si
     JOIN products p ON si.product_id = p.product_id
     WHERE si.sale_id = ?
     ORDER BY si.sale_item_id`,
    [saleId]
  );

  return rows;
}

// Get a sale with its items
async function getSaleWithItems(saleId) {
  const sale = await getSaleById(saleId);

  if (!sale) {
    return null;
  }

  const items = await getSaleItems(saleId);

  return {
    ...sale,
    items
  };
}

// Get a sale and its items using the transaction connection
async function getSaleWithItemsUsingConnection(connection, saleId) {
  const [rows] = await connection.execute(
    `SELECT
       s.sale_id,
       s.customer_id,
       c.customer_name,
       s.sale_date,
       s.total_amount
     FROM sales s
     LEFT JOIN customers c ON s.customer_id = c.customer_id
     WHERE s.sale_id = ?`,
    [saleId]
  );

  if (rows.length === 0) {
    throw new Error("Created sale could not be retrieved.");
  }

  const items = await getSaleItems(saleId, connection);

  return {
    ...rows[0],
    items
  };
}

// Create a sale and reduce stock in one transaction
async function createSale(saleData) {
  const { customer_id, sale_date, items } = saleData || {};

  // Validate customer ID
  if (!Number.isSafeInteger(customer_id) || customer_id <= 0) {
    throw new Error("Invalid customer ID.");
  }

  // Validate sale items before starting the transaction
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("At least one sale item is required.");
  }

  const seenProductIds = new Set();

  for (const item of items) {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item) ||
      !Number.isSafeInteger(item.product_id) ||
      item.product_id <= 0 ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity <= 0 ||
      typeof item.selling_price !== "number" ||
      !Number.isFinite(item.selling_price) ||
      item.selling_price < 0
    ) {
      throw new Error("Invalid sale item details.");
    }

    if (seenProductIds.has(item.product_id)) {
      throw new Error("Duplicate products are not allowed.");
    }

    seenProductIds.add(item.product_id);
  }

  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // Verify customer
    const [customers] = await connection.execute(
      `SELECT customer_id
       FROM customers
       WHERE customer_id = ?`,
      [customer_id]
    );

    if (customers.length === 0) {
      const error = new Error("Customer not found.");
      error.code = "CUSTOMER_NOT_FOUND";
      throw error;
    }

    let totalAmount = 0;

    // Sort products to help reduce deadlocks
    const sortedItems = [...items].sort(
      (a, b) => a.product_id - b.product_id
    );

    // Lock products and validate stock before changing anything
    for (const item of sortedItems) {
      const [products] = await connection.execute(
        `SELECT product_id, stock_quantity
         FROM products
         WHERE product_id = ?
         FOR UPDATE`,
        [item.product_id]
      );

      if (products.length === 0) {
        const error = new Error(
          `Product ID ${item.product_id} was not found.`
        );
        error.code = "PRODUCT_NOT_FOUND";
        throw error;
      }

      if (products[0].stock_quantity < item.quantity) {
        const error = new Error(
          `Insufficient stock for product ID ${item.product_id}.`
        );
        error.code = "INSUFFICIENT_STOCK";
        throw error;
      }

      const subtotal = item.quantity * item.selling_price;

      if (!Number.isFinite(subtotal) || subtotal < 0) {
        throw new Error("Invalid sale item subtotal.");
      }

      totalAmount += subtotal;

      if (!Number.isFinite(totalAmount)) {
        throw new Error("Sale total is outside the supported range.");
      }
    }

    // Create sale header
    const [saleResult] = await connection.execute(
      `INSERT INTO sales (customer_id, sale_date, total_amount)
       VALUES (?, ?, ?)`,
      [customer_id, sale_date, totalAmount]
    );

    const saleId = saleResult.insertId;

    // Save items and reduce stock
    for (const item of sortedItems) {
      await connection.execute(
        `INSERT INTO sale_items
           (sale_id, product_id, quantity, selling_price)
         VALUES (?, ?, ?, ?)`,
        [
          saleId,
          item.product_id,
          item.quantity,
          item.selling_price
        ]
      );

      const [updateResult] = await connection.execute(
        `UPDATE products
         SET stock_quantity = stock_quantity - ?
         WHERE product_id = ?
           AND stock_quantity >= ?`,
        [item.quantity, item.product_id, item.quantity]
      );

      if (updateResult.affectedRows !== 1) {
        const error = new Error(
          `Insufficient stock for product ID ${item.product_id}.`
        );
        error.code = "INSUFFICIENT_STOCK";
        throw error;
      }
    }

    // Read the sale before committing
    const sale = await getSaleWithItemsUsingConnection(
      connection,
      saleId
    );

    await connection.commit();
    transactionStarted = false;

    return sale;
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }

    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  getAllSales,
  getSaleById,
  getSaleItems,
  getSaleWithItems,
  createSale
};