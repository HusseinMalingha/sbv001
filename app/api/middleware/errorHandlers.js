import { sendErrorResponse, sendNotFoundResponse } from "../utils/responseHandler.js";

export const notFoundHandler = (req, res) => {
  return sendNotFoundResponse(res, "Route not found", 404, "ROUTE_NOT_FOUND");
};

export const errorHandler = (err, req, res, next) => {
  req.app.locals.logger.error(err);
  return sendErrorResponse(res, "Internal server error", 500, "INTERNAL_SERVER_ERROR");
};
