import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { isDev } from '../../env.ts'

export class APIError extends Error {
  status: number

  constructor(message: string, status = 500, name = 'APIError') {
    super(message)
    this.message = message
    this.status = status
    this.name = name
  }
}

export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  next(new APIError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'NotFoundError'))
}

export const errorHandler = (
  err: Error | APIError | ZodError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err)

  let status = 500
  let message = 'Internal Server Error'
  let details: unknown = undefined

  if (err instanceof ZodError) {
    status = 400
    message = 'Validation Error'
    details = err.flatten().fieldErrors
  } else if (err instanceof APIError) {
    status = err.status
    message = err.message
  }

    return res.status(status).json({
    error: message,
    ...(details ? { details } : {}),
    ...(isDev() && err.stack ? { stack: err.stack } : {}),
    })
}