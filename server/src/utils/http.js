/**
 * A lightweight error type that carries an HTTP status code so the central
 * error handler can respond with the right status without guessing.
 */
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }

  static badRequest(message = 'Invalid request', details) {
    return new ApiError(400, message, details)
  }

  static unauthorized(message = 'Authentication required') {
    return new ApiError(401, message)
  }

  static forbidden(message = 'You do not have access to this resource') {
    return new ApiError(403, message)
  }

  static notFound(message = 'Resource not found') {
    return new ApiError(404, message)
  }

  static conflict(message = 'Resource already exists') {
    return new ApiError(409, message)
  }
}

/**
 * Wraps an async route handler so rejected promises are forwarded to Express'
 * error middleware instead of crashing the process.
 */
export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next)
}
