import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { auth, AuthRequest } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

router.post('/save', auth, async (req: AuthRequest, res) => {
  try {
    const { template_id, user_code, save_name, description, is_public } = req.body

    console.log('保存代码请求:', {
      userId: req.userId,
      template_id,
      user_code_length: user_code?.length
    })

    if (!req.userId) {
      return res.status(401).json({
        code: 401,
        msg: '用户未登录',
        data: null
      })
    }

    if (!template_id || !user_code) {
      return res.status(400).json({
        code: 400,
        msg: '模板ID和代码内容不能为空',
        data: null
      })
    }

    if (user_code.length > 50000) {
      return res.status(400).json({
        code: 400,
        msg: '代码内容超长',
        data: null
      })
    }

    const template = await prisma.algorithmTemplate.findFirst({
      where: { template_id: Number(template_id), is_delete: 0 }
    })

    if (!template) {
      return res.status(400).json({
        code: 400,
        msg: '算法模板不存在',
        data: null
      })
    }

    const user = await prisma.user.findUnique({
      where: { user_id: req.userId }
    })

    if (!user) {
      return res.status(400).json({
        code: 400,
        msg: '用户不存在',
        data: null
      })
    }

    const record = await prisma.userCodeRecord.create({
      data: {
        user_id: req.userId,
        template_id: Number(template_id),
        user_code,
        save_name: save_name || null,
        description: description || null,
        is_public: is_public ? 1 : 0
      }
    })

    res.json({
      code: 200,
      msg: '保存成功',
      data: { record_id: record.record_id }
    })
  } catch (error: unknown) {
    console.error('保存代码失败:', error)
    res.status(500).json({
      code: 500,
      msg: error instanceof Error ? error.message : '保存失败',
      data: null
    })
  }
})

router.get('/list', auth, async (req: AuthRequest, res) => {
  try {
    const { template_id, is_public } = req.query

    const where: Record<string, unknown> = { user_id: req.userId, is_delete: 0 }
    if (template_id) where.template_id = Number(template_id)
    if (is_public !== undefined) where.is_public = Number(is_public)

    const records = await prisma.userCodeRecord.findMany({
      where,
      include: {
        template: {
          select: { algorithm_name: true, algorithm_type: true }
        }
      },
      orderBy: { update_time: 'desc' }
    })

    res.json({
      code: 200,
      msg: '获取成功',
      data: records
    })
  } catch (error: unknown) {
    res.status(500).json({
      code: 500,
      msg: error instanceof Error ? error.message : '获取失败',
      data: null
    })
  }
})

router.get('/detail/:id', auth, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params

    const record = await prisma.userCodeRecord.findFirst({
      where: { record_id: Number(id), is_delete: 0 }
    })

    if (!record) {
      return res.status(404).json({
        code: 404,
        msg: '代码记录不存在',
        data: null
      })
    }

    if (record.user_id !== req.userId) {
      return res.status(403).json({
        code: 403,
        msg: '无权访问此记录',
        data: null
      })
    }

    res.json({
      code: 200,
      msg: '获取成功',
      data: record
    })
  } catch (error: unknown) {
    res.status(500).json({
      code: 500,
      msg: error instanceof Error ? error.message : '获取失败',
      data: null
    })
  }
})

router.delete('/delete/:id', auth, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params

    const record = await prisma.userCodeRecord.findFirst({
      where: { record_id: Number(id), is_delete: 0 }
    })

    if (!record) {
      return res.status(404).json({
        code: 404,
        msg: '代码记录不存在',
        data: null
      })
    }

    if (record.user_id !== req.userId) {
      return res.status(403).json({
        code: 403,
        msg: '无权删除此记录',
        data: null
      })
    }

    await prisma.userCodeRecord.update({
      where: { record_id: Number(id) },
      data: { is_delete: 1 }
    })

    res.json({
      code: 200,
      msg: '删除成功',
      data: null
    })
  } catch (error: unknown) {
    res.status(500).json({
      code: 500,
      msg: error instanceof Error ? error.message : '删除失败',
      data: null
    })
  }
})

export default router
