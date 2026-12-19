const pool = require("../config/db");

async function getUserByEmail(email) {
  const [rows] = await pool.query(
    `SELECT user_id, full_name, email, password, role, phone,
            status, token_version, created_at
     FROM users
     WHERE email = ?`,
    [email]
  );

  return rows[0] || null;
}

async function getUserById(userId) {
  const [rows] = await pool.query(
    `SELECT user_id, full_name, email, role, phone, status,
            token_version, created_at
     FROM users
     WHERE user_id = ?`,
    [userId]
  );

  return rows[0] || null;
}

async function getAllUsers() {
  const [rows] = await pool.query(
    `SELECT user_id, full_name, email, role, phone, status, created_at
     FROM users
     ORDER BY user_id DESC`
  );

  return rows;
}

async function createUser(userData) {
  const {
    full_name,
    email,
    password,
    role = "Employee",
    phone = null,
  } = userData;

  const [result] = await pool.query(
    `INSERT INTO users (full_name, email, password, role, phone)
     VALUES (?, ?, ?, ?, ?)`,
    [full_name, email, password, role, phone]
  );

  return getUserById(result.insertId);
}

async function getUserWithPasswordById(userId) {
  const [rows] = await pool.query(
    `SELECT user_id, email, password, role, status
     FROM users
     WHERE user_id = ?`,
    [userId]
  );

  return rows[0] || null;
}

async function updateUser(userId, userData) {
  const { full_name, email, role, phone } = userData;

  const [result] = await pool.query(
    `UPDATE users
     SET full_name = ?, email = ?, role = ?, phone = ?
     WHERE user_id = ?`,
    [full_name, email, role, phone, userId]
  );

  return result;
}

async function updateUserStatus(userId, status) {
  const [result] = await pool.query(
    `UPDATE users
     SET status = ?
     WHERE user_id = ?`,
    [status, userId]
  );

  return result;
}

// Update the password and revoke existing tokens atomically.
async function updatePassword(userId, hashedPassword) {
  const [result] = await pool.query(
    `UPDATE users
     SET password = ?, token_version = token_version + 1
     WHERE user_id = ?`,
    [hashedPassword, userId]
  );

  return result;
}

async function updateProfile(userId, profileData) {
  const { full_name, phone } = profileData;

  const [result] = await pool.query(
    `UPDATE users
     SET full_name = ?, phone = ?
     WHERE user_id = ?`,
    [full_name, phone, userId]
  );

  if (result.affectedRows === 0) {
    const existingUser = await getUserById(userId);
    if (!existingUser) return null;
  }

  return getUserById(userId);
}

module.exports = {
  getUserByEmail,
  getUserById,
  getAllUsers,
  createUser,
  getUserWithPasswordById,
  updateUser,
  updateUserStatus,
  updateProfile,
  updatePassword,
};