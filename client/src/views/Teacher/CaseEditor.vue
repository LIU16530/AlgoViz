<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getTemplateList, type AlgorithmTemplate } from '@/api/template'
import { getCaseDetail, saveCase, updateCase } from '@/api/case'
import { generateCodePreview } from '@/api/ai'
import { sortAlgorithms } from '@/utils/sortAlgorithms'
import {
  treeAlgorithms,
  createBinaryTree,
  calculateTreePositions,
  type TreeNode,
} from '@/utils/treeAlgorithms'
import CodeEditor from '@/components/CodeEditor.vue'
import { CanvasRenderer } from '@/utils/canvas'
import { useAlgorithmPlayer } from '@/composables/useAlgorithmPlayer'
import type { TreeNodeData } from '@/types/algorithm'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.params.id)
const caseId = computed(() => Number(route.params.id) || null)

const caseName = ref('')
const category = ref('')
const templateId = ref<number | null>(null)
const customConfig = ref('')
const customCode = ref('')
const teachingNotes = ref('')
const loading = ref(false)
const saving = ref(false)

const aiLoading = ref(false)
const aiPreview = ref('')
const aiError = ref('')

const templates = ref<AlgorithmTemplate[]>([])
const selectedTemplate = computed(() =>
  templates.value.find((t) => t.template_id === templateId.value)
)

const canvasRef = ref<HTMLCanvasElement | null>(null)
let renderer: CanvasRenderer | null = null

const {
  steps,
  currentStep,
  currentStepIndex,
  isPlaying,
  isComplete,
  setSteps,
  nextStep,
  prevStep,
  play,
  pause,
  reset,
} = useAlgorithmPlayer()

const algorithmType = computed(() => selectedTemplate.value?.algorithm_type || 1)
const algorithmCode = computed(() => selectedTemplate.value?.algorithm_code || 'bubble')

const currentCode = computed(() => selectedTemplate.value?.template_code || '')

const comparing = computed(() => currentStep.value?.comparing || [])
const swapping = computed(() => currentStep.value?.swapping || [])
const sorted = computed(() => currentStep.value?.sorted || [])

const treeRoot = ref<TreeNode | null>(null)
const treeNodes = ref<TreeNodeData[]>([])
const visitedNodes = computed<number[]>(() => {
  const visited = currentStep.value?.variables?.visited
  return Array.isArray(visited) ? (visited as number[]) : []
})
const currentNode = computed(() => {
  const visited = visitedNodes.value
  return visited.length > 0 ? visited[visited.length - 1] : null
})

const configArray = computed<number[]>({
  get() {
    try {
      const config = JSON.parse(customConfig.value)
      return Array.isArray(config.array) ? config.array : []
    } catch {
      return []
    }
  },
  set(newValue: number[]) {
    try {
      const config = JSON.parse(customConfig.value)
      config.array = newValue
      customConfig.value = JSON.stringify(config, null, 2)
    } catch {
      customConfig.value = JSON.stringify({ array: newValue }, null, 2)
    }
  },
})

const configNodes = computed<(number | null)[]>({
  get() {
    try {
      const config = JSON.parse(customConfig.value)
      return Array.isArray(config.nodes) ? config.nodes : []
    } catch {
      return []
    }
  },
  set(newValue: (number | null)[]) {
    try {
      const config = JSON.parse(customConfig.value)
      config.nodes = newValue
      customConfig.value = JSON.stringify(config, null, 2)
    } catch {
      customConfig.value = JSON.stringify({ nodes: newValue }, null, 2)
    }
  },
})

function addArrayItem() {
  const newValue = Math.floor(Math.random() * 100) + 1
  configArray.value = [...configArray.value, newValue]
}

function removeArrayItem(index: number) {
  const arr = [...configArray.value]
  arr.splice(index, 1)
  configArray.value = arr
}

function updateArrayItem(index: number, value: number) {
  const arr = [...configArray.value]
  arr[index] = value
  configArray.value = arr
}

function addNodeItem() {
  const currentNodes = configNodes.value.filter((n): n is number => n !== null)
  const maxValue = currentNodes.length > 0 ? Math.max(...currentNodes) : 0
  configNodes.value = [...configNodes.value, maxValue + 1]
}

function removeNodeItem(index: number) {
  const nodes = [...configNodes.value]
  nodes.splice(index, 1)
  configNodes.value = nodes
}

function setNodeNull(index: number) {
  const nodes = [...configNodes.value]
  nodes[index] = null
  configNodes.value = nodes
}

function updateNodeItem(index: number, value: number | null) {
  const nodes = [...configNodes.value]
  nodes[index] = value
  configNodes.value = nodes
}

async function loadTemplates() {
  try {
    const res = await getTemplateList()
    templates.value = res.data || []
    if (!templateId.value && templates.value.length > 0) {
      templateId.value = templates.value[0].template_id
    }
  } catch (e) {
    console.error('加载模板失败', e)
  }
}

async function loadCase() {
  if (!caseId.value) return

  loading.value = true
  try {
    const res = await getCaseDetail(caseId.value)
    if (res.data) {
      caseName.value = res.data.case_name
      category.value = res.data.category || ''
      templateId.value = res.data.template_id
      customConfig.value = res.data.custom_config
      customCode.value = res.data.custom_code || ''
      teachingNotes.value = res.data.teaching_notes || ''
    }
  } catch (e) {
    console.error('加载案例失败', e)
    alert('加载案例失败')
    router.push({ name: 'CaseList' })
  } finally {
    loading.value = false
  }
}

function initDefaultConfig() {
  if (algorithmType.value === 1) {
    customConfig.value = JSON.stringify(
      { array: [5, 3, 8, 1, 2, 7, 4, 6], algorithm: algorithmCode.value },
      null,
      2
    )
  } else {
    customConfig.value = JSON.stringify(
      { nodes: [1, 2, 3, 4, 5, 6, 7], traversal: algorithmCode.value },
      null,
      2
    )
  }
}

function initPreview() {
  if (!renderer) return

  renderer.clear()
  setSteps([])
  reset()
  treeNodes.value = []
  treeRoot.value = null

  try {
    const config = JSON.parse(customConfig.value)

    if (algorithmType.value === 1 && config.array) {
      const generator = sortAlgorithms[algorithmCode.value as keyof typeof sortAlgorithms]?.generateSteps
      if (generator) {
        setSteps(generator(config.array))
        reset()
        renderBars(config.array)
      }
    } else if (algorithmType.value === 2 && config.nodes) {
      treeRoot.value = createBinaryTree(config.nodes)
      updateTreePositions()
      
      const generator = treeAlgorithms[algorithmCode.value as keyof typeof treeAlgorithms]?.generateSteps
      if (generator && treeRoot.value) {
        setSteps(generator(treeRoot.value))
        reset()
        renderTree()
      }
    }
  } catch (e) {
    console.error('配置解析失败', e)
  }
}

function renderBars(array: number[]) {
  if (!renderer) return
  renderer.clear()
  renderer.drawBars(array, comparing.value, swapping.value, sorted.value)
}

function updateTreePositions() {
  if (!canvasRef.value || !treeRoot.value) {
    treeNodes.value = []
    return
  }
  const rect = canvasRef.value.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return
  treeNodes.value = calculateTreePositions(treeRoot.value, rect.width, rect.height)
}

function renderTree() {
  if (!renderer) return
  if (treeNodes.value.length === 0) updateTreePositions()
  if (treeNodes.value.length === 0) return

  renderer.clear()
  treeNodes.value.forEach((node) => {
    if (node.left) renderer!.drawLine(node.x, node.y + 24, node.left.x, node.left.y - 24, '#64748b')
    if (node.right) renderer!.drawLine(node.x, node.y + 24, node.right.x, node.right.y - 24, '#64748b')
  })
  treeNodes.value.forEach((node) => {
    const isVisited = visitedNodes.value.includes(Number(node.value))
    const isCurrent = currentNode.value === node.value
    renderer!.drawTreeNode(node.x, node.y, node.value, isVisited, isCurrent)
  })
}

async function generateAIPreview() {
  if (!currentCode.value) return

  aiLoading.value = true
  aiError.value = ''
  aiPreview.value = ''

  try {
    const res = await generateCodePreview(currentCode.value, selectedTemplate.value?.algorithm_name)
    if (res.code === 200) {
      aiPreview.value = res.data.preview
    } else {
      aiError.value = res.msg || 'AI 分析失败'
    }
  } catch (e) {
    console.error('AI 分析失败:', e)
    aiError.value = 'AI 服务暂时不可用，请稍后再试'
  } finally {
    aiLoading.value = false
  }
}

async function handleSave() {
  if (!caseName.value) {
    alert('请输入案例名称')
    return
  }
  if (!templateId.value) {
    alert('请选择算法模板')
    return
  }

  saving.value = true
  try {
    const data = {
      template_id: templateId.value,
      case_name: caseName.value,
      category: category.value || undefined,
      custom_config: customConfig.value,
      custom_code: customCode.value || undefined,
      teaching_notes: teachingNotes.value || undefined,
    }

    if (isEdit.value && caseId.value) {
      await updateCase(caseId.value, data)
    } else {
      await saveCase(data)
    }
    router.push({ name: 'CaseList' })
  } catch (e) {
    alert('保存失败')
  } finally {
    saving.value = false
  }
}

watch(selectedTemplate, async (newTemplate, oldTemplate) => {
  if (!newTemplate) return
  
  const typeChanged = oldTemplate && newTemplate.algorithm_type !== oldTemplate.algorithm_type
  
  treeNodes.value = []
  treeRoot.value = null
  setSteps([])
  reset()
  
  await nextTick()
  
  if (!isEdit.value || typeChanged) {
    initDefaultConfig()
  }
  
  await nextTick()
  
  if (renderer && canvasRef.value) {
    const rect = canvasRef.value.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      initPreview()
    } else {
      setTimeout(() => initPreview(), 200)
    }
  }
})

watch([currentStep, customConfig], () => {
  try {
    const config = JSON.parse(customConfig.value)
    if (algorithmType.value === 1 && config.array) {
      renderBars(currentStep.value?.variables?.array || config.array)
    } else if (algorithmType.value === 2 && config.nodes) {
      renderTree()
    }
  } catch {
    // ignore
  }
})

watch([configArray, configNodes], () => {
  nextTick(() => initPreview())
}, { deep: true })

onMounted(async () => {
  await loadTemplates()
  if (isEdit.value) {
    await loadCase()
  } else {
    initDefaultConfig()
  }
  if (canvasRef.value) {
    renderer = new CanvasRenderer(canvasRef.value)
    nextTick(() => setTimeout(() => initPreview(), 100))
  }
})
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-900">{{ isEdit ? '编辑案例' : '创建案例' }}</h2>
      <router-link to="/teacher/cases" class="text-gray-600 hover:text-gray-800">返回列表</router-link>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="text-gray-400">加载中...</div>
    </div>

    <div v-else class="grid lg:grid-cols-2 gap-8">
      <div class="space-y-6">
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">基本信息</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">案例名称 *</label>
              <input
                v-model="caseName"
                type="text"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="请输入案例名称"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">算法模板 *</label>
              <select
                v-model="templateId"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option v-for="t in templates" :key="t.template_id" :value="t.template_id">
                  {{ t.algorithm_name }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">分类</label>
              <input
                v-model="category"
                type="text"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="如：基础、进阶、高级"
              />
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">数据配置</h3>

          <div v-if="algorithmType === 1" class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">排序数组元素</span>
              <button
                class="text-sm bg-primary-100 text-primary-700 px-3 py-1 rounded-lg hover:bg-primary-200"
                @click="addArrayItem"
              >
                + 添加元素
              </button>
            </div>
            <div class="space-y-2">
              <div
                v-for="(item, index) in configArray"
                :key="index"
                class="flex items-center gap-2 p-2 bg-gray-50 rounded-lg"
              >
                <span class="w-8 text-center text-sm text-gray-500">{{ index + 1 }}</span>
                <input
                  :value="item"
                  type="number"
                  class="w-20 border border-gray-300 rounded px-2 py-1 text-center"
                  @input="updateArrayItem(index, Number(($event.target as HTMLInputElement).value))"
                />
                <button
                  class="p-1 text-gray-500 hover:text-red-500 ml-auto"
                  title="删除"
                  @click="removeArrayItem(index)"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div v-else class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">二叉树节点（层序）</span>
              <button
                class="text-sm bg-primary-100 text-primary-700 px-3 py-1 rounded-lg hover:bg-primary-200"
                @click="addNodeItem"
              >
                + 添加节点
              </button>
            </div>
            <div class="space-y-2">
              <div
                v-for="(item, index) in configNodes"
                :key="index"
                class="flex items-center gap-2 p-2 bg-gray-50 rounded-lg"
              >
                <span class="w-8 text-center text-sm text-gray-500">{{ index + 1 }}</span>
                <input
                  :value="item === null ? '' : item"
                  type="number"
                  placeholder="null"
                  class="w-20 border border-gray-300 rounded px-2 py-1 text-center"
                  @input="updateNodeItem(index, ($event.target as HTMLInputElement).value ? Number(($event.target as HTMLInputElement).value) : null)"
                />
                <button
                  class="p-1 text-gray-500 hover:text-amber-500"
                  title="置空（保持树结构）"
                  @click="setNodeNull(index)"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                </button>
                <button
                  class="p-1 text-gray-500 hover:text-red-500"
                  title="删除"
                  @click="removeNodeItem(index)"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">自定义配置（JSON）</h3>
          <textarea
            v-model="customConfig"
            rows="6"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder='{"array": [5, 3, 8, 1, 2]}'
          ></textarea>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">模板代码</h3>
          <div v-if="!selectedTemplate" class="text-gray-400 text-center py-8">
            请先选择算法模板
          </div>
          <div v-else class="space-y-4">
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-600">
                当前模板: <span class="font-medium text-gray-900">{{ selectedTemplate.algorithm_name }}</span>
              </span>
              <span
                :class="algorithmType === 1 ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'"
                class="px-2 py-1 rounded-full text-xs"
              >
                {{ algorithmType === 1 ? '排序算法' : '树遍历' }}
              </span>
            </div>
            <div class="h-64 border border-gray-200 rounded-lg overflow-hidden">
              <CodeEditor :model-value="currentCode" language="javascript" :read-only="true" theme="vs-dark" />
            </div>
            <div class="flex items-center gap-2">
              <button
                :disabled="aiLoading || !currentCode"
                class="text-sm bg-purple-100 text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                @click="generateAIPreview"
              >
                <svg v-if="aiLoading" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                {{ aiLoading ? 'AI 分析中...' : 'AI 分析代码' }}
              </button>
              <span v-if="aiError" class="text-sm text-red-500">{{ aiError }}</span>
            </div>
            <div v-if="aiPreview" class="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-200">
              <div class="flex items-center gap-2 mb-2">
                <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span class="font-medium text-purple-700">AI 代码分析</span>
              </div>
              <div class="text-sm text-gray-700 whitespace-pre-wrap">{{ aiPreview }}</div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">
            自定义代码
            <span class="text-sm font-normal text-gray-500">(可选，覆盖模板代码)</span>
          </h3>
          <div class="h-64 border border-gray-200 rounded-lg overflow-hidden">
            <CodeEditor v-model="customCode" language="javascript" />
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">教学备注</h3>
          <textarea
            v-model="teachingNotes"
            rows="4"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="输入教学备注或讲解词"
          ></textarea>
        </div>

        <div class="flex justify-end gap-4">
          <router-link to="/teacher/cases" class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            取消
          </router-link>
          <button
            :disabled="saving"
            class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50"
            @click="handleSave"
          >
            {{ saving ? '保存中...' : '保存' }}
          </button>
        </div>
      </div>

      <div class="space-y-6">
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">预览</h3>
          <div class="relative bg-gray-50 rounded-lg" style="height: 280px">
            <canvas ref="canvasRef" class="w-full h-full"></canvas>
          </div>

          <div class="mt-4 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-sm text-gray-600">进度:</span>
              <div class="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  class="h-full bg-primary-600 transition-all duration-300"
                  :style="{ width: `${((currentStepIndex + 1) / steps.length) * 100 || 0}%` }"
                ></div>
              </div>
              <span class="text-sm text-gray-600">
                {{ Math.round(((currentStepIndex + 1) / steps.length) * 100) || 0 }}%
              </span>
            </div>
            <div class="text-sm text-gray-600">步骤: {{ currentStepIndex + 1 }} / {{ steps.length }}</div>
          </div>

          <div class="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              v-if="!isPlaying"
              :disabled="isComplete || steps.length === 0"
              class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              @click="play"
            >
              播放
            </button>
            <button v-else class="bg-warning text-white px-6 py-2 rounded-lg hover:opacity-90" @click="pause">
              暂停
            </button>
            <button
              :disabled="currentStepIndex <= 0"
              class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50"
              @click="prevStep"
            >
              上一步
            </button>
            <button
              :disabled="isComplete"
              class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50"
              @click="nextStep"
            >
              下一步
            </button>
            <button class="bg-danger text-white px-6 py-2 rounded-lg hover:opacity-90" @click="reset">
              重置
            </button>
          </div>
        </div>

        <div v-if="currentStep" class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">当前步骤</h3>
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="text-sm text-gray-500">操作</div>
            <div class="text-gray-900">{{ currentStep.message }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
