<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCaseList, deleteCase, type TeacherCase } from '@/api/case'

const router = useRouter()

const cases = ref<TeacherCase[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const filterCategory = ref('')
const filterTemplate = ref<number | undefined>(undefined)

async function loadCases() {
  loading.value = true
  error.value = null
  try {
    const res = await getCaseList({
      category: filterCategory.value || undefined,
      template_id: filterTemplate.value,
    })
    if (res.code === 200) {
      cases.value = res.data || []
    } else {
      error.value = res.msg || '加载失败'
    }
  } catch (e) {
    console.error('加载案例失败:', e)
    if (e instanceof Error) {
      error.value = e.message
    } else if (typeof e === 'object' && e !== null && 'msg' in e) {
      error.value = (e as { msg: string }).msg
    } else {
      error.value = '网络错误，请稍后重试'
    }
  } finally {
    loading.value = false
  }
}

function createCase() {
  router.push({ name: 'CaseCreate' })
}

function editCase(id: number) {
  router.push({ name: 'CaseEdit', params: { id } })
}

async function handleDelete(id: number, name: string) {
  if (confirm(`确定要删除案例「${name}」吗？`)) {
    try {
      await deleteCase(id)
      loadCases()
    } catch (e) {
      alert('删除失败')
    }
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  loadCases()
})
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-900">案例管理</h2>
      <button
        class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        @click="createCase"
      >
        创建案例
      </button>
    </div>

    <div class="bg-white rounded-xl shadow-lg p-4 mb-6">
      <div class="flex items-center gap-4">
        <div>
          <label class="block text-sm text-gray-600 mb-1">分类筛选</label>
          <input
            v-model="filterCategory"
            type="text"
            placeholder="输入分类"
            class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <button
          class="mt-6 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200"
          @click="loadCases"
        >
          筛选
        </button>
        <button
          class="mt-6 text-gray-600 hover:text-gray-800"
          @click="
            () => {
              filterCategory = ''
              loadCases()
            }
          "
        >
          重置
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="text-gray-400">加载中...</div>
    </div>

    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
      <div class="text-red-600 mb-4">{{ error }}</div>
      <button
        class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
        @click="loadCases"
      >
        重试
      </button>
    </div>

    <div v-else-if="cases.length === 0" class="bg-white rounded-xl shadow-lg p-12 text-center">
      <div class="text-gray-400 mb-4">暂无案例</div>
      <button class="text-primary-600 hover:text-primary-700" @click="createCase">
        创建第一个案例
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
              算法类型
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              分类
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              创建时间
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              操作
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="c in cases" :key="c.case_id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">{{ c.case_name }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-500">{{ c.template?.algorithm_name || '-' }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="px-2 py-1 text-xs rounded-full bg-primary-100 text-primary-700">
                {{ c.category || '未分类' }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ formatDate(c.create_time) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm space-x-3">
              <button
                class="text-primary-600 hover:text-primary-700 font-medium"
                @click="editCase(c.case_id)"
              >
                编辑
              </button>
              <button
                class="text-danger hover:opacity-80 font-medium"
                @click="handleDelete(c.case_id, c.case_name)"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
