import { ApiError } from '../utils/http.js'

/**
 * Validates request data against a Zod schema.
 * `target` selects which part of the request to validate and, once parsed,
 * stores the sanitised value back on the request.
 */
export const validate =
  (schema, target = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[target])
    if (!result.success) {
      const issues = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }))
      return next(ApiError.badRequest('Validation failed', issues))
    }
    if (target === 'query') {
      // Express 5 exposes req.query as a getter, so assign field-by-field.
      Object.keys(req.query).forEach((key) => delete req.query[key])
      Object.assign(req.query, result.data)
    } else {
      req[target] = result.data
    }
    return next()
  }
