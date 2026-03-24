import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { config } from 'dotenv'
import userRoutes from './routes/userRoutes'
import templateRoutes from './routes/templateRoutes'
import codeRoutes from './routes/codeRoutes'
import caseRoutes from './routes/caseRoutes'
import shareRoutes from './routes/shareRoutes'
import aiRoutes from './routes/aiRoutes'
import { errorHandler } from './middleware/error'

config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { code: 429, msg: '请求过于频繁，请稍后再试', data: null }
})
app.use('/api/', limiter)

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { code: 429, msg: '登录请求过于频繁，请稍后再试', data: null }
})
app.use('/api/user/login', loginLimiter)

app.use('/api/user', userRoutes)
app.use('/api/template', templateRoutes)
app.use('/api/code', codeRoutes)
app.use('/api/case', caseRoutes)
app.use('/api/share', shareRoutes)
app.use('/api/ai', aiRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ code: 200, msg: '服务运行正常', data: { status: 'ok' } })
})

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`)
})

export default app
