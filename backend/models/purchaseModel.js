const pool = require("../config/db");

// Get all purchases with supplier details
async function getAllPurchases() {
  const [rows] = await pool.execute(
    `SELECT
       p.purchase_id,
       p.supplier_id,
       s.supplier_name,
       p.purchase_date,
       p.total_amount
     FROM purchases p
     LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
     ORDER BY p.purchase_id DESC`
  );

  return rows;
}

// Get one purchase with its supplier
async function getPurchaseById(purchaseId) {
  const [rows] = await pool.execute(
    `SELECT
       p.purchase_id,
       p.supplier_id,
       s.supplier_name,
       p.purchase_date,
       p.total_amount
     FROM purchases p
     LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
     WHERE p.purchase_id = ?`,
    [purchaseId]
  );

  return rows[0] || null;
}

// Get purchase items
async function getPurchaseItems(purchaseId, connection = pool) {
  const [rows] = await connection.execute(
    `SELECT
       pi.purchase_item_id,
       pi.purchase_id,
       pi.product_id,
       pr.product_name,
       pr.sku,
       pi.quantity,
       pi.cost_price,
       (pi.quantity * pi.cost_price) AS subtotal
     FROM purchase_items pi
     JOIN products pr ON pi.product_id = pr.product_id
     WHERE pi.purchase_id = ?
     ORDER BY pi.purchase_item_id`,
    [purchaseId]
  );

  return rows;
}

// Get a purchase and its items
async function getPurchaseWithItems(purchaseId) {
  const purchase = await getPurchaseById(purchaseId);

  if (!purchase) {
    return null;
  }

  const items = await getPurchaseItems(purchaseId);

  return {
    ...purchase,
    items,
  };
}

// Create a purchase and increase stock in one transaction

async function createPurchase(purchaseData) {
  const { supplier_id, purchase_date, items } = purchaseData;
  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // Verify supplier exists
    const [suppliers] = await connection.execute(
      "SELECT supplier_id FROM suppliers WHERE supplier_id = ?",
      [supplier_id]
    );

    if (suppliers.length === 0) {
      const error = new Error("Supplier not found.");
      error.code = "SUPPLIER_NOT_FOUND";
      throw error;
    }

    let totalAmount = 0;

    // Lock products and validate the purchase items
    for (const item of items) {
      const [products] = await connection.execute(
        `SELECT product_id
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

      const subtotal = item.quantity * item.cost_price;

      if (!Number.isFinite(subtotal) || subtotal < 0) {
        throw new Error("Invalid purchase item subtotal.");
      }

      totalAmount += subtotal;

      if (!Number.isFinite(totalAmount)) {
        throw new Error("Purchase total is outside the supported range.");
      }
    }

    // Create purchase header
    const [purchaseResult] = await connection.execute(
      `INSERT INTO purchases
         (supplier_id, purchase_date, total_amount)
       VALUES (?, ?, ?)`,
      [supplier_id, purchase_date, totalAmount]
    );

    const purchaseId = purchaseResult.insertId;

    // Save purchase items and increase stock
    for (const item of items) {
      await connection.execute(
        `INSERT INTO purchase_items
           (purchase_id, product_id, quantity, cost_price)
         VALUES (?, ?, ?, ?)`,
        [
          purchaseId,
          item.product_id,
          item.quantity,
          item.cost_price,
        ]
      );

      await connection.execute(
        `UPDATE products
         SET stock_quantity = stock_quantity + ?
         WHERE product_id = ?`,
        [item.quantity, item.product_id]
      );
    }

    // Read the created purchase before committing
    const purchase = await getPurchaseWithItemsUsingConnection(
      connection,
      purchaseId
    );

    await connection.commit();
    transactionStarted = false;

    return purchase;
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }

    throw error;
  } finally {
    connection.release();
  }
}

// Read purchase and items using the same transaction connection
async function getPurchaseWithItemsUsingConnection(connection, purchaseId) {
  const [rows] = await connection.execute(
    `SELECT
       p.purchase_id,
       p.supplier_id,
       s.supplier_name,
       p.purchase_date,
       p.total_amount
     FROM purchases p
     LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
     WHERE p.purchase_id = ?`,
    [purchaseId]
  );

  if (rows.length === 0) {
    throw new Error("Created purchase could not be retrieved.");
  }

  const items = await getPurchaseItems(purchaseId, connection);

  return {
    ...rows[0],
    items,
  };
}


module.exports = {
  getAllPurchases,
  getPurchaseById,
  getPurchaseItems,
  getPurchaseWithItems,
  createPurchase,
};