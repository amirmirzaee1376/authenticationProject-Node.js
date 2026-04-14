import type { Request, Response, NextFunction } from 'express'
import type { ZodSchema } from 'zod'

export const validateBody =
  <T>(schema: ZodSchema<T>) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
      return res.status(400).json({
        error: 'Validation Error',
        details: result.error.flatten().fieldErrors,
      })
    }

    req.body = result.data
    next()
  }