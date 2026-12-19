const userModel = require("../models/userModel");
const { comparePassword, hashPassword } = require("../utils/hashPassword");
const { generateToken } = require("../utils/jwt");
async function login(req, res) {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Find user by email
    const user = await userModel.getUserByEmail(
      email.trim().toLowerCase()
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check account status
    if (user.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    // Verify password
    const passwordMatch = await comparePassword(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Generate JWT
    const token = generateToken(user);

    // Return user details without password
    const { password: savedPassword, ...userDetails } = user;

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: userDetails,
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "An error occurred during login.",
    });
  }
}

async function getMe(req, res) {
  try {
    const user = await userModel.getUserById(req.user.user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching your account.",
    });
  }
}
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Current and new passwords are required.",
      });
    }

    
if (newPassword.length < 12 || newPassword.length > 72) {
  return res.status(400).json({
    success: false,
    message: "Password must be between 12 and 72 characters.",
  });
}

if (
  !/[a-z]/.test(newPassword) ||
  !/[A-Z]/.test(newPassword) ||
  !/[0-9]/.test(newPassword) ||
  !/[^A-Za-z0-9]/.test(newPassword)
) {
  return res.status(400).json({
    success: false,
    message:
      "Password must include uppercase, lowercase, a number, and a special character.",
  });
}


    const user = await userModel.getUserWithPasswordById(
      req.user.user_id
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const passwordMatch = await comparePassword(
      currentPassword,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const hashedPassword = await hashPassword(newPassword);

    await userModel.updatePassword(
      user.user_id,
      hashedPassword
    );

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to change password.",
    });
  }
}
async function updateProfile(req, res) {
  try {
    const { full_name, phone } = req.body;

    
if (
  typeof full_name !== "string" ||
  !full_name.trim() ||
  full_name.trim().length > 100
) {
  return res.status(400).json({
    success: false,
    message: "Full name must be between 1 and 100 characters.",
  });
}

if (
  phone != null &&
  (typeof phone !== "string" || phone.trim().length > 20)
) {
  return res.status(400).json({
    success: false,
    message: "Phone must be text with a maximum of 20 characters.",
  });
}


    const user = await userModel.updateProfile(
      req.user.user_id,
      {
        full_name: full_name.trim(),
        phone: phone?.trim() || null,
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user,
    });
  } catch (error) {
    console.error("Update profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile.",
    });
  }
}
module.exports = {
  login,
  getMe,
  changePassword,
  updateProfile
};