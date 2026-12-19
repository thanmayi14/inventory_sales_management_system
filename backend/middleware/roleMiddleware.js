
// Restrict access to specific user roles
function roleMiddleware(...allowedRoles) {
  // Support both roleMiddleware("Admin")
  // and roleMiddleware(["Admin"])
  const roles = allowedRoles.flat();

  return function (req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Please log in to access this resource.",
      });
    }

    const userRole = String(req.user.role || "").trim().toLowerCase();
    const permittedRoles = roles.map((role) =>
      String(role).trim().toLowerCase()
    );

    if (!permittedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };
}

module.exports = roleMiddleware;
