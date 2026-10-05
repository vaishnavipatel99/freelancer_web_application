const createError = require("../utils/createError");

const isRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        createError(403, "You are not allowed to access this route")
      );
    }

    next();
  };
};

module.exports = isRole;