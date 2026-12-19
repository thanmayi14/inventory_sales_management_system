const bcrypt = require("bcryptjs");

// Hash a password before saving it
async function hashPassword(password) {
  const saltRounds = 10;

  const hashedPassword = await bcrypt.hash(
    password,
    saltRounds
  );

  return hashedPassword;
}

// Compare a login password with its stored hash
async function comparePassword(password, hashedPassword) {
  return bcrypt.compare(password, hashedPassword);
}

module.exports = {
  hashPassword,
  comparePassword,
};
