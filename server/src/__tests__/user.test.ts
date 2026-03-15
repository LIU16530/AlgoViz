import request from 'supertest'
import express from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import userRoutes from '../routes/userRoutes'
import { PrismaClient } from '@prisma/client'

const app = express()
app.use(express.json())
app.use('/api/user', userRoutes)

const prisma = new PrismaClient()

jest.mock('@prisma/client', () => {
  const mockUser = {
    user_id: 1,
    username: 'testuser',
    password: '$2b$10$mockhashedpassword',
    email: 'test@example.com',
    role: 1,
    avatar: null,
    create_time: new Date(),
    last_login_time: null
  }

  return {
    PrismaClient: jest.fn().mockImplementation(() => ({
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn()
      }
    }))
  }
})

const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>

describe('用户接口测试', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('POST /api/user/register', () => {
    it('应该成功注册新用户', async () => {
      mockPrisma.user.findUnique.mockResolvedValueOnce(null)
      mockPrisma.user.create.mockResolvedValue({
        user_id: 1,
        username: 'newuser',
        password: 'hashedpassword',
        role: 1,
        email: 'new@example.com',
        avatar: null,
        create_time: new Date(),
        update_time: null,
        last_login_time: null
      })

      const res = await request(app)
        .post('/api/user/register')
        .send({
          username: 'newuser',
          password: 'Password123',
          role: 1,
          email: 'new@example.com'
        })

      expect(res.status).toBe(201)
      expect(res.body.code).toBe(200)
      expect(res.body.msg).toBe('注册成功')
      expect(res.body.data.username).toBe('newuser')
    })

    it('用户名已存在时应该返回错误', async () => {
      mockPrisma.user.findUnique.mockResolvedValueOnce({
        user_id: 1,
        username: 'existinguser',
        password: 'hashedpassword',
        role: 1,
        email: null,
        avatar: null,
        create_time: new Date(),
        update_time: null,
        last_login_time: null
      })

      const res = await request(app)
        .post('/api/user/register')
        .send({
          username: 'existinguser',
          password: 'Password123',
          role: 1
        })

      expect(res.body.code).toBe(1001)
      expect(res.body.msg).toBe('用户名已存在')
    })

    it('用户名长度不足时应该返回验证错误', async () => {
      const res = await request(app)
        .post('/api/user/register')
        .send({
          username: 'ab',
          password: 'Password123',
          role: 1
        })

      expect(res.body.msg).toContain('用户名长度')
    })

    it('密码格式不正确时应该返回验证错误', async () => {
      const res = await request(app)
        .post('/api/user/register')
        .send({
          username: 'validuser',
          password: 'simplepassword',
          role: 1
        })

      expect(res.body.msg).toContain('密码')
    })

    it('角色不在范围内时应该返回验证错误', async () => {
      const res = await request(app)
        .post('/api/user/register')
        .send({
          username: 'validuser',
          password: 'Password123',
          role: 3
        })

      expect(res.body.msg).toContain('角色')
    })

    it('邮箱格式错误时应该返回验证错误', async () => {
      const res = await request(app)
        .post('/api/user/register')
        .send({
          username: 'validuser',
          password: 'Password123',
          role: 1,
          email: 'invalidemail'
        })

      expect(res.body.msg).toContain('邮箱')
    })
  })

  describe('POST /api/user/login', () => {
    it('应该成功登录', async () => {
      const hashedPassword = await bcrypt.hash('Password123', 10)
      
      mockPrisma.user.findUnique.mockResolvedValue({
        user_id: 1,
        username: 'testuser',
        password: hashedPassword,
        role: 1,
        email: 'test@example.com',
        avatar: null,
        create_time: new Date(),
        update_time: null,
        last_login_time: null
      })

      mockPrisma.user.update.mockResolvedValue({
        user_id: 1,
        username: 'testuser',
        password: hashedPassword,
        role: 1,
        email: 'test@example.com',
        avatar: null,
        create_time: new Date(),
        update_time: null,
        last_login_time: new Date()
      })

      const res = await request(app)
        .post('/api/user/login')
        .send({
          username: 'testuser',
          password: 'Password123'
        })

      expect(res.status).toBe(200)
      expect(res.body.code).toBe(200)
      expect(res.body.msg).toBe('登录成功')
      expect(res.body.data.token).toBeDefined()
      expect(res.body.data.user.username).toBe('testuser')
    })

    it('用户不存在时应该返回错误', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null)

      const res = await request(app)
        .post('/api/user/login')
        .send({
          username: 'nonexistent',
          password: 'Password123'
        })

      expect(res.body.code).toBe(1006)
      expect(res.body.msg).toBe('用户不存在')
    })

    it('密码错误时应该返回错误', async () => {
      const hashedPassword = await bcrypt.hash('CorrectPassword123', 10)
      
      mockPrisma.user.findUnique.mockResolvedValue({
        user_id: 1,
        username: 'testuser',
        password: hashedPassword,
        role: 1,
        email: 'test@example.com',
        avatar: null,
        create_time: new Date(),
        update_time: null,
        last_login_time: null
      })

      const res = await request(app)
        .post('/api/user/login')
        .send({
          username: 'testuser',
          password: 'WrongPassword123'
        })

      expect(res.body.code).toBe(1005)
      expect(res.body.msg).toBe('密码错误')
    })

    it('缺少用户名或密码时应该返回错误', async () => {
      const res = await request(app)
        .post('/api/user/login')
        .send({
          username: 'testuser'
        })

      expect(res.body.msg).toContain('请输入用户名和密码')
    })
  })
})

describe('JWT Token 验证', () => {
  it('应该生成有效的 JWT token', () => {
    const secret = process.env.JWT_SECRET || 'test-jwt-secret-key'
    const payload = { userId: 1, role: 1 }
    
    const token = jwt.sign(payload, secret, { expiresIn: '24h' })
    const decoded = jwt.verify(token, secret) as { userId: number; role: number }
    
    expect(decoded.userId).toBe(1)
    expect(decoded.role).toBe(1)
  })

  it('无效 token 应该抛出错误', () => {
    const secret = process.env.JWT_SECRET || 'test-jwt-secret-key'
    
    expect(() => {
      jwt.verify('invalid-token', secret)
    }).toThrow()
  })
})

describe('密码加密', () => {
  it('应该正确加密密码', async () => {
    const password = 'TestPassword123'
    const hashedPassword = await bcrypt.hash(password, 10)
    
    expect(hashedPassword).not.toBe(password)
    expect(hashedPassword.length).toBeGreaterThan(0)
  })

  it('应该正确验证密码', async () => {
    const password = 'TestPassword123'
    const hashedPassword = await bcrypt.hash(password, 10)
    
    const isMatch = await bcrypt.compare(password, hashedPassword)
    expect(isMatch).toBe(true)
    
    const isWrongMatch = await bcrypt.compare('WrongPassword', hashedPassword)
    expect(isWrongMatch).toBe(false)
  })
})
