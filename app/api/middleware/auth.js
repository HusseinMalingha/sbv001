import { sendUnauthorizedResponse } from "../utils/responseHandler.js";

export const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return sendUnauthorizedResponse(res, "Unauthorized. Please log in first.");
};