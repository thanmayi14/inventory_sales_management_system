const pool = require("../config/db");

// Get all customers
async function getAllCustomers() {
  const [rows] = await pool.execute(
    `SELECT
       customer_id,
       customer_name,
       email,
       phone,
       address,
       created_at
     FROM customers
     ORDER BY customer_id DESC`
  );

  return rows;
}

// Get one customer by ID
async function getCustomerById(customerId) {
  const [rows] = await pool.execute(
    `SELECT
       customer_id,
       customer_name,
       email,
       phone,
       address,
       created_at
     FROM customers
     WHERE customer_id = ?`,
    [customerId]
  );

  return rows[0] || null;
}

// Create a customer
async function createCustomer(customerData) {
  const {
    customer_name,
    email,
    phone,
    address,
  } = customerData;

  const [result] = await pool.execute(
    `INSERT INTO customers (
       customer_name,
       email,
       phone,
       address
     )
     VALUES (?, ?, ?, ?)`,
    [
      customer_name,
      email ?? null,
      phone ?? null,
      address ?? null,
    ]
  );

  return getCustomerById(result.insertId);
}

// Update a customer
async function updateCustomer(customerId, customerData) {
  const {
    customer_name,
    email,
    phone,
    address,
  } = customerData;

  const [result] = await pool.execute(
    `UPDATE customers
     SET customer_name = ?,
         email = ?,
         phone = ?,
         address = ?
     WHERE customer_id = ?`,
    [
      customer_name,
      email ?? null,
      phone ?? null,
      address ?? null,
      customerId,
    ]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return getCustomerById(customerId);
}

// Delete a customer
async function deleteCustomer(customerId) {
  const [result] = await pool.execute(
    `DELETE FROM customers
     WHERE customer_id = ?`,
    [customerId]
  );

  return result.affectedRows > 0;
}

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};