<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  getShareList,
  generateShareLink,
  deleteShare,
  renewShare,
  getShareStat,
  type ShareLink,
  type VisitLog
} from '@/api/share'
import { getCaseList, type TeacherCase } from '@/api/case'

const shares = ref<ShareLink[]>([])
const cases = ref<TeacherCase[]>([])
const loading = ref(false)
const showGenerateModal = ref(false)
const showStatModal = ref(false)
const selectedShare = ref<ShareLink | null>(null)
const statLoading = ref(false)
const visitLogs = ref<VisitLog[]>([])
const chartData = ref<{ date: string; count: number }[]>([])

const generateForm = ref({
  case_id: 0,
  expire_time: ''
})

const expireOptions = [
  { label: '永久有效', value: '' },
  { label: '7天', value: getExpireDate(7) },
  { label: '30天', value: getExpireDate(30) },
  { label: '90天', value: getExpireDate(90) }
]

function getExpireDate(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 19).replace('T', ' ')
}

async function loadShares() {
  loading.value = true
  try {
    const res = await getShareList()
    if (res.code === 200) {
      shares.value = res.data || []
    }
  } catch (error) {
    console.error('加载分享列表失败:', error)
  } finally {
    loading.value = false
  }
}

async function loadCases() {
  try {
    const res = await getCaseList()
    if (res.code === 200) {
      cases.value = res.data || []
    }
  } catch (error) {
    console.error('加载案例列表失败:', error)
  }
}

async function handleGenerate() {
  if (!generateForm.value.case_id) {
    alert('请选择要分享的案例')
    return
  }

  try {
    const res = await generateShareLink({
      case_id: generateForm.value.case_id,
      expire_time: generateForm.value.expire_time || undefined
    })
    if (res.code === 200) {
      showGenerateModal.value = false
      generateForm.value = { case_id: 0, expire_time: '' }
      await loadShares()
      const shareCode = res.data.share_code
      const link = `${window.location.origin}/share/${shareCode}`
      navigator.clipboard.writeText(link)
      alert('分享链接已生成并复制到剪贴板！')
    } else {
      alert(res.msg || '生成分享链接失败')
    }
  } catch (error) {
    console.error('生成分享链接失败:', error)
    alert('生成分享链接失败')
  }
}

async function handleDelete(shareId: number) {
  if (!confirm('确定要删除此分享链接吗？删除后无法恢复。')) return

  try {
    const res = await deleteShare(shareId)
    if (res.code === 200) {
      await loadShares()
    } else {
      alert(res.msg || '删除失败')
    }
  } catch (error) {
    console.error('删除分享失败:', error)
    alert('删除分享失败')
  }
}

async function handleRenew(share: ShareLink) {
  const newExpire = prompt('请输入新的过期时间（留空表示永久有效）\n格式：YYYY-MM-DD HH:mm:ss')
  if (newExpire === null) return

  try {
    const res = await renewShare(share.share_id, newExpire || undefined)
    if (res.code === 200) {
      await loadShares()
      alert('续期成功')
    } else {
      alert(res.msg || '续期失败')
    }
  } catch (error) {
    console.error('续期失败:', error)
    alert('续期失败')
  }
}

function copyLink(shareCode: string) {
  const link = `${window.location.origin}/share/${shareCode}`
  navigator.clipboard.writeText(link)
  alert('链接已复制到剪贴板')
}

async function showStats(share: ShareLink) {
  selectedShare.value = share
  showStatModal.value = true
  statLoading.value = true

  try {
    const res = await getShareStat(share.share_id)
    if (res.code === 200) {
      visitLogs.value = res.data.visit_logs || []
      generateChartData(res.data.visit_logs)
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  } finally {
    statLoading.value = false
  }
}

function generateChartData(logs: VisitLog[]) {
  const dailyVisits: Record<string, number> = {}
  logs.forEach(log => {
    const date = new Date(log.visit_time).toISOString().split('T')[0]
    dailyVisits[date] = (dailyVisits[date] || 0) + 1
  })

  chartData.value = Object.entries(dailyVisits)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([date, count]) => ({ date, count }))
}

const maxCount = computed(() => {
  return Math.max(...chartData.value.map(d => d.count), 1)
})

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

function formatDuration(seconds: number): string {
  if (!seconds) return '0秒'
  if (seconds < 60) return `${seconds}秒`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}分${seconds % 60}秒`
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${hours}小时${minutes}分`
}

function isExpired(share: ShareLink): boolean {
  if (!share.expire_time) return false
  return new Date(share.expire_time) < new Date()
}

onMounted(() => {
  loadShares()
  loadCases()
})
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-900">分享管理</h2>
      <button
        class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
        @click="showGenerateModal = true"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        <span>生成分享链接</span>
      </button>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-64">
      <div class="text-gray-500">加载中...</div>
    </div>

    <div v-else-if="shares.length === 0" class="bg-white rounded-xl shadow-lg p-12 text-center">
      <svg
        class="w-16 h-16 mx-auto text-gray-300 mb-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
        />
      </svg>
      <p class="text-gray-500 mb-4">暂无分享链接</p>
      <button
        class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        @click="showGenerateModal = true"
      >
        生成第一个分享链接
      </button>
    </div>

    <div v-else class="bg-white rounded-xl shadow-lg overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              案例名称
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              分享码
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              访问次数
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              创建时间
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              过期时间
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              状态
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              操作
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr
            v-for="share in shares"
            :key="share.share_id"
            :class="{ 'bg-gray-50': isExpired(share) }"
          >
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
              {{ share.case?.case_name || '-' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
              {{ share.share_code }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              <span
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
              >
                {{ share.visit_count }} 次
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ formatDate(share.create_time) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ share.expire_time ? formatDate(share.expire_time) : '永久有效' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span
                v-if="isExpired(share)"
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"
              >
                已过期
              </span>
              <span
                v-else
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
              >
                有效
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
              <button
                class="text-primary-600 hover:text-primary-700"
                @click="copyLink(share.share_code)"
              >
                复制
              </button>
              <button class="text-blue-600 hover:text-blue-700" @click="showStats(share)">
                统计
              </button>
              <button
                v-if="isExpired(share)"
                class="text-yellow-600 hover:text-yellow-700"
                @click="handleRenew(share)"
              >
                续期
              </button>
              <button class="text-red-600 hover:text-red-700" @click="handleDelete(share.share_id)">
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 生成分享链接弹窗 -->
    <div
      v-if="showGenerateModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">生成分享链接</h3>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">选择案例</label>
            <select
              v-model="generateForm.case_id"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option :value="0">请选择案例</option>
              <option v-for="c in cases" :key="c.case_id" :value="c.case_id">
                {{ c.case_name }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">有效期</label>
            <select
              v-model="generateForm.expire_time"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option v-for="opt in expireOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
        </div>

        <div class="flex justify-end gap-3 mt-6">
          <button
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            @click="showGenerateModal = false"
          >
            取消
          </button>
          <button
            class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            @click="handleGenerate"
          >
            生成
          </button>
        </div>
      </div>
    </div>

    <!-- 统计弹窗 -->
    <div
      v-if="showStatModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-gray-900">访问统计</h3>
          <button class="text-gray-400 hover:text-gray-600" @click="showStatModal = false">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div v-if="selectedShare" class="mb-6">
          <div class="grid grid-cols-3 gap-4 text-center">
            <div class="bg-blue-50 rounded-lg p-4">
              <div class="text-3xl font-bold text-blue-600">{{ selectedShare.visit_count }}</div>
              <div class="text-sm text-gray-500 mt-1">总访问次数</div>
            </div>
            <div class="bg-green-50 rounded-lg p-4">
              <div class="text-3xl font-bold text-green-600">
                {{ formatDuration(selectedShare.total_duration || 0) }}
              </div>
              <div class="text-sm text-gray-500 mt-1">总停留时长</div>
            </div>
            <div class="bg-purple-50 rounded-lg p-4">
              <div class="text-sm font-bold text-purple-600">
                {{ formatDate(selectedShare.last_visit_time) }}
              </div>
              <div class="text-sm text-gray-500 mt-1">最近访问</div>
            </div>
          </div>
        </div>

        <!-- 访问趋势图表 -->
        <div v-if="chartData.length > 0" class="mb-6">
          <h4 class="text-sm font-medium text-gray-700 mb-3">访问趋势（最近14天）</h4>
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="flex items-end justify-between h-32 gap-1">
              <div
                v-for="item in chartData"
                :key="item.date"
                class="flex-1 flex flex-col items-center"
              >
                <div
                  class="w-full bg-primary-500 rounded-t transition-all duration-300"
                  :style="{ height: `${(item.count / maxCount) * 100}%`, minHeight: '4px' }"
                ></div>
                <div class="text-xs text-gray-500 mt-1 truncate w-full text-center">
                  {{ item.date.slice(5) }}
                </div>
                <div class="text-xs text-gray-400">{{ item.count }}</div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="statLoading" class="flex items-center justify-center h-32">
          <div class="text-gray-500">加载中...</div>
        </div>

        <div v-else-if="visitLogs.length === 0" class="text-center py-8 text-gray-500">
          暂无访问记录
        </div>

        <div v-else>
          <h4 class="text-sm font-medium text-gray-700 mb-3">访问记录</h4>
          <div class="max-h-48 overflow-y-auto border border-gray-200 rounded-lg">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50 sticky top-0">
                <tr>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">访问时间</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">停留时长</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">IP地址</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200">
                <tr v-for="log in visitLogs" :key="log.log_id">
                  <td class="px-4 py-2 text-sm text-gray-900">{{ formatDate(log.visit_time) }}</td>
                  <td class="px-4 py-2 text-sm text-gray-500">
                    {{ log.duration ? formatDuration(log.duration) : '-' }}
                  </td>
                  <td class="px-4 py-2 text-sm text-gray-500 font-mono">
                    {{ log.ip_address || '-' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex justify-end mt-4">
          <button
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            @click="showStatModal = false"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
