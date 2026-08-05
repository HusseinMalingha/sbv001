/**
 * Standardized Success Response Handler
 */

export const sendSuccessResponse = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Standardized Paginated Response Handler
 */

export const sendPaginatedSuccess = (res, data, pagination, message = 'Success') => {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination,
  });
};

/**
 * Standardized Error Response Handler
 */

export const sendErrorResponse = (res, message = "Internal Server Error", statusCode = 500, code = "INTERNAL_ERROR") => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
};

/**
 * Standardized Validation Error Response Handler
 */

export const sendValidationErrorResponse = (res, errors, message = "Validation Error", statusCode = 400, code = "VALIDATION_ERROR") => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      details: errors,
    },
  });
};

/**
 * Standardized Not Found Response Handler
 */

export const sendNotFoundResponse = (res, message = "Resource Not Found", statusCode = 404, code = "NOT_FOUND") => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
};

/**
 * Standardized Unauthorized Response Handler
 */

export const sendUnauthorizedResponse = (res, message = "Unauthorized Access", statusCode = 401, code = "UNAUTHORIZED") => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
};

/**
 * Standardized Forbidden Response Handler
 */

export const sendForbiddenResponse = (res, message = "Forbidden Access", statusCode = 403, code = "FORBIDDEN") => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
};