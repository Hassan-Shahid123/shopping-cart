const jwt = require("jsonwebtoken");

const { UnauthorizedError, ForbiddenError } = require("../errors");
const queries = require("../db/queries");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";

  if (!header.startsWith("Bearer ")) {
    throw new UnauthorizedError("Authentication required");
  }

  const token = header.slice("Bearer ".length);

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new UnauthorizedError("Invalid or expired token");
  }

  req.userId = payload.sub;

  queries
    .getUserById(payload.sub)
    .then((user) => {
      if (!user) {
        throw new UnauthorizedError("User not found");
      }

      req.user = user;
      next();
    })
    .catch(next);
}

function requireRole(role) {
  return function requireRoleMiddleware(req, res, next) {
    if (req.user && req.user.role === role) {
      return next();
    }

    next(new ForbiddenError("You do not have permission to perform this action"));
  };
}

module.exports = {
  requireAuth,
  requireRole,
};
