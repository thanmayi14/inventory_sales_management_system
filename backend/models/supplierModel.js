const pool = require("../config/db");

// Get all suppliers
async function getAllSuppliers() {
  const [rows] = await pool.execute(
    `SELECT supplier_id, supplier_name, contact_person, email,
            phone, address, status, created_at
     FROM suppliers
     ORDER BY supplier_id DESC`
  );

  return rows;
}

// Get one supplier by ID
async function getSupplierById(supplierId) {
  const [rows] = await pool.execute(
    `SELECT supplier_id, supplier_name, contact_person, email,
            phone, address, status, created_at
     FROM suppliers
     WHERE supplier_id = ?`,
    [supplierId]
  );

  return rows[0] || null;
}

// Create a supplier
async function createSupplier(supplierData) {
  const {
    supplier_name,
    contact_person,
    email,
    phone,
    address,
    status,
  } = supplierData;

  const [result] = await pool.execute(
    `INSERT INTO suppliers
       (supplier_name, contact_person, email, phone, address, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      supplier_name,
      contact_person ?? null,
      email ?? null,
      phone ?? null,
      address ?? null,
      status ?? "Active",
    ]
  );

  return getSupplierById(result.insertId);
}

// Update a supplier
async function updateSupplier(supplierId, supplierData) {
  const {
    supplier_name,
    contact_person,
    email,
    phone,
    address,
    status,
  } = supplierData;

  const [result] = await pool.execute(
    `UPDATE suppliers
     SET supplier_name = ?,
         contact_person = ?,
         email = ?,
         phone = ?,
         address = ?,
         status = ?
     WHERE supplier_id = ?`,
    [
      supplier_name,
      contact_person ?? null,
      email ?? null,
      phone ?? null,
      address ?? null,
      status,
      supplierId,
    ]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return getSupplierById(supplierId);
}

// Delete a supplier
async function deleteSupplier(supplierId) {
  const [result] = await pool.execute(
    `DELETE FROM suppliers
     WHERE supplier_id = ?`,
    [supplierId]
  );

  return result.affectedRows > 0;
}

module.exports = {
  getAllSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
};