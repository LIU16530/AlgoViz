import { Router, Request, Response } from 'express'
import { body, validationResult } from 'express-validator'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'
import { auth, AuthRequest } from '../middleware/auth'
import { createError } from '../middleware/error'

const router = Router()
const prisma = new PrismaClient()

const registerValidation = [
  body('username')
    .isLength({ min: 4, max: 20 })
    .withMessage('用户名长度需在4-20位之间')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('用户名只能包含字母、数字和下划线'),
  body('password')
    .isLength({ min: 8, max: 20 })
    .withMessage('密码长度需在8-20位之间')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('密码需包含大小写字母和数字'),
  body('role')
    .isIn([1, 2])
    .withMessage('角色选择错误'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('邮箱格式错误')
]

router.post('/register', registerValidation, async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      throw createError(400, errors.array()[0].msg)
    }

    const { username, password, role, email } = req.body

    const existingUser = await prisma.user.findUnique({
      where: { username }
    })

    if (existingUser) {
      throw createError(1001, '用户名已存在')
    }

    if (email) {
      const existingEmail = await prisma.user.findUnique({
        where: { email }
      })
      if (existingEmail) {
        throw createError(1002, '邮箱已被注册')
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role,
        email
      }
    })

    res.status(201).json({
      code: 200,
      msg: '注册成功',
      data: {
        user_id: user.user_id,
        username: user.username,
        role: user.role
      }
    })
  } catch (error: any) {
    res.status(error.status || 500).json({
      code: error.code || 500,
      msg: error.message || '注册失败',
      data: null
    })
  }
})

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      throw createError(400, '请输入用户名和密码')
    }

    const user = await prisma.user.findUnique({
      where: { username }
    })

    if (!user) {
      throw createError(1006, '用户不存在')
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      throw createError(1005, '密码错误')
    }

    await prisma.user.update({
      where: { user_id: user.user_id },
      data: { last_login_time: new Date() }
    })

    const token = jwt.sign(
      { userId: user.user_id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    )

    res.json({
      code: 200,
      msg: '登录成功',
      data: {
        token,
        user: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          role: user.role,
          avatar: user.avatar
        }
      }
    })
  } catch (error: any) {
    res.status(error.status || 500).json({
      code: error.code || 500,
      msg: error.message || '登录失败',
      data: null
    })
  }
})

router.get('/info', auth, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { user_id: req.userId }
    })

    if (!user) {
      throw createError(1006, '用户不存在')
    }

    res.json({
      code: 200,
      msg: '获取成功',
      data: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        create_time: user.create_time
      }
    })
  } catch (error: any) {
    res.status(error.status || 500).json({
      code: error.code || 500,
      msg: error.message || '获取用户信息失败',
      data: null
    })
  }
})

router.post('/logout', async (req: Request, res: Response) => {
  res.json({
    code: 200,
    msg: '登出成功',
    data: null
  })
})

router.put('/password', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body

    if (!oldPassword || !newPassword) {
      throw createError(400, '请输入旧密码和新密码')
    }

    const user = await prisma.user.findUnique({
      where: { user_id: req.userId }
    })

    if (!user) {
      throw createError(1006, '用户不存在')
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password)

    if (!isMatch) {
      throw createError(1005, '旧密码错误')
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    await prisma.user.update({
      where: { user_id: req.userId },
      data: { password: hashedPassword, update_time: new Date() }
    })

    res.json({
      code: 200,
      msg: '密码修改成功',
      data: null
    })
  } catch (error: any) {
    res.status(error.status || 500).json({
      code: error.code || 500,
      msg: error.message || '密码修改失败',
      data: null
    })
  }
})

export default router
