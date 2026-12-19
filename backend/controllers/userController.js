const userModel = require("../models/userModel");
const { hashPassword } = require("../utils/hashPassword");


function validatePassword(password) {
  if (typeof password !== "string") {
    return "Password is required.";
  }

  if (password.length < 12 || password.length > 72) {
    return "Password must be between 12 and 72 characters.";
  }

  if (
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    return "Password must include uppercase, lowercase, a number, and a special character.";
  }

  return null;
}


async function getAllUsers(req, res) {
  try {
    const users = await userModel.getAllUsers();

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users.",
    });
  }
}

async function createUser(req, res) {
  try {
    const { full_name, email, password, role, phone } = req.body;

    // Validate required fields
    if (!full_name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email, and password are required.",
      });
    }

    if (typeof full_name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid input.",
      });
    }

    const cleanName = full_name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Full name must be between 1 and 100 characters.",
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      cleanEmail.length > 254 ||
      !emailPattern.test(cleanEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }
    
    if (phone !== undefined && phone !== null && phone !== "") {
      if (typeof phone !== "string" || phone.trim().length > 20) {
        return res.status(400).json({
          success: false,
          message: "Phone must be text with a maximum of 20 characters.",
        });
      }
    }
    
    
const passwordError = validatePassword(password);

if (passwordError) {
  return res.status(400).json({
    success: false,
    message: passwordError,
  });
}


    if (role && !["Admin", "Employee"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be Admin or Employee.",
      });
    }

    const hashedPassword = await hashPassword(password);

    const user = await userModel.createUser({
      full_name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: role || "Employee",
      phone: phone ? phone.trim() : null,
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully.",
      user,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email already exists.",
      });
    }

    console.error("Create user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create user.",
    });
  }
}

async function updateUser(req, res) {
  try {
    const userId = Number(req.params.id);
    const { full_name, email, role, phone } = req.body;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (
      typeof full_name !== "string" ||
      typeof email !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Full name and email are required.",
      });
    }

    const cleanName = full_name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Full name must be between 1 and 100 characters.",
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (cleanEmail.length > 254 || !emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (!["Admin", "Employee"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be Admin or Employee.",
      });
    }

    let cleanPhone = null;

    if (phone !== undefined && phone !== null && phone !== "") {
      if (typeof phone !== "string" || phone.trim().length > 20) {
        return res.status(400).json({
          success: false,
          message: "Phone must be text with a maximum of 20 characters.",
        });
      }

      cleanPhone = phone.trim();
    }

    const existingUser = await userModel.getUserById(userId);

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Prevent demoting the last active Admin.
    if (
      existingUser.role === "Admin" &&
      existingUser.status === "Active" &&
      role !== "Admin"
    ) {
      const users = await userModel.getAllUsers();

      const activeAdminCount = users.filter(
        (user) =>
          user.role === "Admin" &&
          user.status === "Active"
      ).length;

      if (activeAdminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: "You cannot change the role of the last active Admin.",
        });
      }
    }

    await userModel.updateUser(userId, {
      full_name: cleanName,
      email: cleanEmail,
      role,
      phone: cleanPhone,
    });

    const updatedUser = await userModel.getUserById(userId);

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email already exists.",
      });
    }

    console.error("Update user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update user.",
    });
  }
}

  
  
async function updateUserStatus(req, res) {
  try {
    const userId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive.",
      });
    }

    // Check whether the target user exists first.
    const user = await userModel.getUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Prevent an Admin from disabling their own account.
    if (
      Number(req.user.user_id) === userId &&
      status === "Inactive"
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    // Prevent deactivation of the last active Admin.
    if (user.role === "Admin" && status === "Inactive") {
      const activeAdmins = await userModel.getAllUsers();

      const activeAdminCount = activeAdmins.filter(
        (admin) =>
          admin.role === "Admin" &&
          admin.status === "Active"
      ).length;

      if (activeAdminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: "You cannot deactivate the last active Admin.",
        });
      }
    }

    await userModel.updateUserStatus(userId, status);

    const updatedUser = await userModel.getUserById(userId);

    return res.status(200).json({
      success: true,
      message: "User status updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update user status.",
    });
  }
}

  module.exports = {
    getAllUsers,
    createUser,
    updateUser,
    updateUserStatus,
  };