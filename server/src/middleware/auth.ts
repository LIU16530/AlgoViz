import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthRequest extends Request {
  userId?: number
  userRole?: number
}

export const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 401,
      msg: '未授权，请先登录',
      data: null
    })
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: number; role: number }
    req.userId = decoded.userId
    req.userRole = decoded.role
    next()
  } catch (error) {
    return res.status(401).json({
      code: 401,
      msg: 'Token无效或已过期',
      data: null
    })
  }
}

export const requireTeacher = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.userRole !== 2) {
    return res.status(403).json({
      code: 403,
      msg: '权限不足，仅教师可访问',
      data: null
    })
  }
  next()
}
