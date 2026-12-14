import { ApiError } from '../utils/http.js'
import { env } from '../config/env.js'

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`))
}

/**
 * Central error handler. Converts known error types into consistent JSON
 * responses and hides internal details in production.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500
  let message = err.message || 'Something went wrong'

  if (err.code === 'P2002') {
    status = 409
    message = 'A record with these details already exists'
  } else if (err.code === 'P2025') {
    status = 404
    message = 'Resource not found'
  } else if (err.name === 'ZodError') {
    status = 400
    message = 'Validation failed'
  }

  if (status >= 500 && env.isProduction) {
    message = 'Internal server error'
  }

  if (status >= 500) {
    // Surface stack traces in the server log for debugging.
    // eslint-disable-next-line no-console
    console.error(err)
  }

  res.status(status).json({
    success: false,
    message,
    details: err.details || (err.issues ? err.issues : undefined),
  })
}
