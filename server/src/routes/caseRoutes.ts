import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { auth, AuthRequest, requireTeacher } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

router.get('/list', auth, requireTeacher, async (req: AuthRequest, res) => {
  try {
    const { category, template_id } = req.query

    const where: any = { user_id: req.userId, is_delete: 0 }
    if (category) where.category = String(category)
    if (template_id) where.template_id = Number(template_id)

    const cases = await prisma.teacherCase.findMany({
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
      data: cases
    })
  } catch (error: any) {
    res.status(500).json({
      code: 500,
      msg: error.message || '获取失败',
      data: null
    })
  }
})

router.get('/detail/:id', auth, requireTeacher, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params

    const caseData = await prisma.teacherCase.findFirst({
      where: { case_id: Number(id), is_delete: 0 },
      include: {
        template: true
      }
    })

    if (!caseData) {
      return res.status(404).json({
        code: 4002,
        msg: '案例不存在',
        data: null
      })
    }

    if (caseData.user_id !== req.userId) {
      return res.status(403).json({
        code: 4003,
        msg: '无权访问此案例',
        data: null
      })
    }

    res.json({
      code: 200,
      msg: '获取成功',
      data: caseData
    })
  } catch (error: any) {
    res.status(500).json({
      code: 500,
      msg: error.message || '获取失败',
      data: null
    })
  }
})

router.post('/save', auth, requireTeacher, async (req: AuthRequest, res) => {
  try {
    const { template_id, case_name, category, custom_config, custom_code, teaching_notes } = req.body

    console.log('保存案例请求:', {
      userId: req.userId,
      template_id,
      case_name,
      hasConfig: !!custom_config
    })

    if (!template_id || !case_name || !custom_config) {
      return res.status(400).json({
        code: 400,
        msg: '缺少必要参数',
        data: null
      })
    }

    const caseData = await prisma.teacherCase.create({
      data: {
        user_id: req.userId!,
        template_id,
        case_name,
        category,
        custom_config,
        custom_code,
        teaching_notes
      }
    })

    res.json({
      code: 200,
      msg: '保存成功',
      data: { case_id: caseData.case_id }
    })
  } catch (error: any) {
    console.error('保存案例失败:', error)
    res.status(500).json({
      code: 500,
      msg: error.message || '保存失败',
      data: null
    })
  }
})

router.put('/update/:id', auth, requireTeacher, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params
    const { case_name, category, custom_config, custom_code, teaching_notes } = req.body

    const existingCase = await prisma.teacherCase.findFirst({
      where: { case_id: Number(id), is_delete: 0 }
    })

    if (!existingCase) {
      return res.status(404).json({
        code: 4002,
        msg: '案例不存在',
        data: null
      })
    }

    if (existingCase.user_id !== req.userId) {
      return res.status(403).json({
        code: 4003,
        msg: '无权修改此案例',
        data: null
      })
    }

    await prisma.teacherCase.update({
      where: { case_id: Number(id) },
      data: {
        case_name,
        category,
        custom_config,
        custom_code,
        teaching_notes,
        update_time: new Date()
      }
    })

    res.json({
      code: 200,
      msg: '更新成功',
      data: null
    })
  } catch (error: any) {
    res.status(500).json({
      code: 500,
      msg: error.message || '更新失败',
      data: null
    })
  }
})

router.delete('/delete/:id', auth, requireTeacher, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params

    const existingCase = await prisma.teacherCase.findFirst({
      where: { case_id: Number(id), is_delete: 0 }
    })

    if (!existingCase) {
      return res.status(404).json({
        code: 4002,
        msg: '案例不存在',
        data: null
      })
    }

    if (existingCase.user_id !== req.userId) {
      return res.status(403).json({
        code: 4003,
        msg: '无权删除此案例',
        data: null
      })
    }

    await prisma.teacherCase.update({
      where: { case_id: Number(id) },
      data: { is_delete: 1 }
    })

    res.json({
      code: 200,
      msg: '删除成功',
      data: null
    })
  } catch (error: any) {
    res.status(500).json({
      code: 500,
      msg: error.message || '删除失败',
      data: null
    })
  }
})

export default router
