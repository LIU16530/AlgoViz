import { Request, Response, NextFunction } from 'express'

export interface ApiError extends Error {
  code?: number
  status?: number
}

export const errorHandler = (
  err: ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error('Error:', err)

  const statusCode = err.status || 500
  const code = err.code || 500

  res.status(statusCode).json({
    code,
    msg: err.message || '服务器内部错误',
    data: null
  })
}

export const createError = (code: number, message: string, status: number = 400): ApiError => {
  const error: ApiError = new Error(message)
  error.code = code
  error.status = status
  return error
}
