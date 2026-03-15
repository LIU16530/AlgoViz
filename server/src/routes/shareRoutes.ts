import { Router, Request } from 'express'
import { PrismaClient } from '@prisma/client'
import { auth, AuthRequest, requireTeacher } from '../middleware/auth'
import { v4 as uuidv4 } from 'uuid'

const router = Router()
const prisma = new PrismaClient()

router.get('/list', auth, requireTeacher, async (req: AuthRequest, res) => {
  try {
    const shares = await prisma.shareLink.findMany({
      where: {
        case: { user_id: req.userId }
      },
      include: {
        case: {
          select: { case_name: true }
        }
      },
      orderBy: { create_time: 'desc' }
    })

    res.json({
      code: 200,
      msg: '获取成功',
      data: shares
    })
  } catch (error: any) {
    res.status(500).json({
      code: 500,
      msg: error.message || '获取失败',
      data: null
    })
  }
})

router.post('/generate', auth, requireTeacher, async (req: AuthRequest, res) => {
  try {
    const { case_id, expire_time } = req.body

    if (!case_id) {
      return res.status(400).json({
        code: 400,
        msg: '缺少案例ID',
        data: null
      })
    }

    const caseData = await prisma.teacherCase.findFirst({
      where: { case_id, is_delete: 0 }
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
        msg: '无权分享此案例',
        data: null
      })
    }

    const shareCode = uuidv4().replace(/-/g, '').substring(0, 12)

    const share = await prisma.shareLink.create({
      data: {
        case_id,
        share_code: shareCode,
        expire_time: expire_time ? new Date(expire_time) : null
      }
    })

    res.json({
      code: 200,
      msg: '生成成功',
      data: {
        share_id: share.share_id,
        share_code: share.share_code
      }
    })
  } catch (error: any) {
    res.status(500).json({
      code: 500,
      msg: error.message || '生成失败',
      data: null
    })
  }
})

router.get('/detail/:code', async (req: Request, res) => {
  try {
    const { code } = req.params

    const share = await prisma.shareLink.findUnique({
      where: { share_code: code },
      include: {
        case: {
          include: {
            template: true
          }
        }
      }
    })

    if (!share) {
      return res.status(404).json({
        code: 5001,
        msg: '分享链接不存在',
        data: null
      })
    }

    if (share.is_valid !== 1) {
      return res.status(400).json({
        code: 5003,
        msg: '分享链接已失效',
        data: null
      })
    }

    if (share.expire_time && new Date() > share.expire_time) {
      return res.status(400).json({
        code: 5002,
        msg: '分享链接已过期',
        data: null
      })
    }

    await prisma.$transaction([
      prisma.shareLink.update({
        where: { share_id: share.share_id },
        data: {
          visit_count: { increment: 1 },
          last_visit_time: new Date()
        }
      }),
      prisma.visitLog.create({
        data: {
          share_id: share.share_id,
          ip_address: req.ip,
          user_agent: req.headers['user-agent']
        }
      })
    ])

    res.json({
      code: 200,
      msg: '获取成功',
      data: {
        case_name: share.case.case_name,
        template: share.case.template,
        custom_config: share.case.custom_config,
        custom_code: share.case.custom_code,
        teaching_notes: share.case.teaching_notes
      }
    })
  } catch (error: any) {
    res.status(500).json({
      code: 500,
      msg: error.message || '获取失败',
      data: null
    })
  }
})

router.get('/stat/:id', auth, requireTeacher, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params

    const share = await prisma.shareLink.findFirst({
      where: { share_id: Number(id) },
      include: {
        case: { select: { user_id: true } }
      }
    })

    if (!share) {
      return res.status(404).json({
        code: 5001,
        msg: '分享链接不存在',
        data: null
      })
    }

    if (share.case.user_id !== req.userId) {
      return res.status(403).json({
        code: 403,
        msg: '无权查看此统计',
        data: null
      })
    }

    const visitLogs = await prisma.visitLog.findMany({
      where: { share_id: share.share_id },
      orderBy: { visit_time: 'desc' },
      take: 100
    })

    res.json({
      code: 200,
      msg: '获取成功',
      data: {
        share_id: share.share_id,
        visit_count: share.visit_count,
        total_duration: share.total_duration,
        last_visit_time: share.last_visit_time,
        visit_logs: visitLogs
      }
    })
  } catch (error: any) {
    res.status(500).json({
      code: 500,
      msg: error.message || '获取失败',
      data: null
    })
  }
})

router.delete('/delete/:id', auth, requireTeacher, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params

    const share = await prisma.shareLink.findFirst({
      where: { share_id: Number(id) },
      include: { case: { select: { user_id: true } } }
    })

    if (!share) {
      return res.status(404).json({
        code: 5001,
        msg: '分享链接不存在',
        data: null
      })
    }

    if (share.case.user_id !== req.userId) {
      return res.status(403).json({
        code: 403,
        msg: '无权删除此分享',
        data: null
      })
    }

    await prisma.shareLink.update({
      where: { share_id: Number(id) },
      data: { is_valid: 0 }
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
