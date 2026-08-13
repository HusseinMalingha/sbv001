import { sendForbiddenResponse, sendUnauthorizedResponse } from "../utils/responseHandler.js";

export const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return sendUnauthorizedResponse(res, "Unauthorized. Please log in first.");
};

export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    return sendUnauthorizedResponse(res, "Unauthorized. Please log in first.");
  }

  if (!roles.includes(req.user.role)) {
    return sendForbiddenResponse(res, "Forbidden. Insufficient permissions.");
  }

  return next();
};
