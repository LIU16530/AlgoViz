import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { auth, AuthRequest } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

router.get('/list', async (req, res) => {
  try {
    const { algorithm_type, difficulty } = req.query

    const where = { is_delete: 0 }
    if (algorithm_type) Object.assign(where, { algorithm_type: Number(algorithm_type) })
    if (difficulty) Object.assign(where, { difficulty: Number(difficulty) })

    const templates = await prisma.algorithmTemplate.findMany({
      where,
      orderBy: { template_id: 'asc' }
    })

    console.log('查询到的模板数量:', templates.length)
    if (templates.length > 0) {
      console.log('第一个模板的 template_code:', templates[0].template_code)
    }

    res.json({
      code: 200,
      msg: '获取成功',
      data: templates.map(t => ({
        template_id: t.template_id,
        algorithm_type: t.algorithm_type,
        algorithm_name: t.algorithm_name,
        algorithm_code: t.algorithm_code,
        template_code: t.template_code,
        description: t.description,
        difficulty: t.difficulty
      }))
    })
  } catch (error: unknown) {
    console.error('获取模板列表失败:', error)
    res.status(500).json({
      code: 500,
      msg: error instanceof Error ? error.message : '获取失败',
      data: null
    })
  }
})

router.get('/detail/:id', async (req, res) => {
  try {
    const { id } = req.params

    const template = await prisma.algorithmTemplate.findFirst({
      where: { template_id: Number(id), is_delete: 0 }
    })

    if (!template) {
      return res.status(404).json({
        code: 2001,
        msg: '算法模板不存在',
        data: null
      })
    }

    res.json({
      code: 200,
      msg: '获取成功',
      data: template
    })
  } catch (error: any) {
    res.status(500).json({
      code: 500,
      msg: error.message || '获取失败',
      data: null
    })
  }
})

export default router
