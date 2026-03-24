import express from 'express'
import { body, validationResult } from 'express-validator'
import axios from 'axios'

const router = express.Router()

const SILICONFLOW_API_KEY = process.env.SILICONFLOW_API_KEY || ''
const SILICONFLOW_API_URL = 'https://api.siliconflow.cn/v1/chat/completions'

router.post(
  '/generate-preview',
  async (req, res) => {
    try {
      const { code, algorithmName } = req.body

      if (!code) {
        return res.status(400).json({
          code: 400,
          msg: '代码内容不能为空',
          data: null
        })
      }

      if (!SILICONFLOW_API_KEY) {
        return res.status(500).json({
          code: 500,
          msg: 'AI 服务未配置，请设置 SILICONFLOW_API_KEY 环境变量',
          data: null
        })
      }

      const prompt = `请分析以下${algorithmName || '算法'}代码，生成一个简洁的代码预览描述，包括：
1. 算法核心思想（一句话）
2. 时间复杂度
3. 空间复杂度
4. 关键步骤说明（3-5个要点）

代码：
\`\`\`javascript
${code}
\`\`\`

请用中文回答，格式简洁，适合在教学场景展示。`

      const response = await axios.post(
        SILICONFLOW_API_URL,
        {
          model: 'Qwen/Qwen2.5-7B-Instruct',
          messages: [
            {
              role: 'system',
              content: '你是一个算法教学助手，擅长用简洁清晰的语言解释算法代码。'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${SILICONFLOW_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      )

      const aiResponse = response.data.choices[0]?.message?.content || ''

      res.json({
        code: 200,
        msg: '生成成功',
        data: {
          preview: aiResponse,
          model: response.data.model,
          usage: response.data.usage
        }
      })
    } catch (error: unknown) {
      console.error('AI 生成失败:', error)
      if (axios.isAxiosError(error)) {
        return res.status(error.response?.status || 500).json({
          code: error.response?.status || 500,
          msg: error.response?.data?.error?.message || 'AI 服务调用失败',
          data: null
        })
      }
      res.status(500).json({
        code: 500,
        msg: error instanceof Error ? error.message : '生成失败',
        data: null
      })
    }
  }
)

router.post(
  '/explain-step',
  async (req, res) => {
    try {
      const { step, algorithmName, variables } = req.body

      if (!step) {
        return res.status(400).json({
          code: 400,
          msg: '步骤信息不能为空',
          data: null
        })
      }

      if (!SILICONFLOW_API_KEY) {
        return res.status(500).json({
          code: 500,
          msg: 'AI 服务未配置',
          data: null
        })
      }

      const prompt = `在${algorithmName || '排序算法'}的可视化演示中，当前步骤是：
操作：${step.action}
说明：${step.message}
变量状态：${JSON.stringify(variables || {})}

请用一句话（不超过30字）解释这个步骤的含义，要求通俗易懂，适合初学者理解。`

      const response = await axios.post(
        SILICONFLOW_API_URL,
        {
          model: 'Qwen/Qwen2.5-7B-Instruct',
          messages: [
            {
              role: 'system',
              content: '你是一个算法教学助手，用简洁的语言解释算法步骤。'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 100,
          temperature: 0.5
        },
        {
          headers: {
            'Authorization': `Bearer ${SILICONFLOW_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      )

      const explanation = response.data.choices[0]?.message?.content || ''

      res.json({
        code: 200,
        msg: '生成成功',
        data: {
          explanation
        }
      })
    } catch (error: unknown) {
      console.error('AI 解释失败:', error)
      res.status(500).json({
        code: 500,
        msg: error instanceof Error ? error.message : '解释失败',
        data: null
      })
    }
  }
)

export default router
