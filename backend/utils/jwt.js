const jwt = require("jsonwebtoken");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET must be configured with at least 32 characters."
    );
  }

  return secret;
}

function generateToken(user) {
  return jwt.sign(
    {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
      token_version: user.token_version ?? 0,
    },
    getJwtSecret(),
    {
      expiresIn: "1d",
      algorithm: "HS256",
    }
  );
}

function verifyToken(token) {
  return jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"],
  });
}

module.exports = {
  generateToken,
  verifyToken,
};