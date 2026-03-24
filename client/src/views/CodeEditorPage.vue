<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import CodeEditor from '@/components/CodeEditor.vue'
import { CanvasRenderer } from '@/utils/canvas'
import { sortAlgorithms, type SortAlgorithmKey } from '@/utils/sortAlgorithms'
import {
  treeAlgorithms,
  createBinaryTree,
  calculateTreePositions,
  type TreeAlgorithmKey,
  type TreeNode,
} from '@/utils/treeAlgorithms'
import { useAlgorithmPlayer } from '@/composables/useAlgorithmPlayer'
import { sandbox } from '@/utils/sandbox'
import { getTemplateDetail, getTemplateList } from '@/api/template'
import { saveCode, getCodeList, deleteCode, type CodeRecord } from '@/api/code'
import type { TreeNodeData } from '@/types/algorithm'
import type { AlgorithmTemplate } from '@/api/template'

const route = useRoute()

const canvasRef = ref<HTMLCanvasElement | null>(null)
let renderer: CanvasRenderer | null = null

const algorithmType = ref<1 | 2>(1)
const algorithm = ref<string>('bubble')
const code = ref('')
const customInput = ref('')
const executionResult = ref<string>('')
const isRunning = ref(false)
const savedCodes = ref<CodeRecord[]>([])
const showSaveDialog = ref(false)
const saveName = ref('')
const saveDescription = ref('')
const templates = ref<AlgorithmTemplate[]>([])

const {
  steps,
  currentStep,
  currentStepIndex,
  isPlaying,
  isComplete,
  progress,
  speed,
  setSteps,
  nextStep,
  prevStep,
  play,
  pause,
  reset,
  setSpeed,
} = useAlgorithmPlayer()

const speedOptions = [0.5, 1, 2, 4, 8]

const algorithmOptions = computed(() => {
  if (algorithmType.value === 1) {
    return Object.entries(sortAlgorithms).map(([key, value]) => ({
      value: key,
      label: value.name,
    }))
  } else {
    return Object.entries(treeAlgorithms).map(([key, value]) => ({
      value: key,
      label: value.name,
    }))
  }
})

const comparing = computed(() => currentStep.value?.comparing || [])
const swapping = computed(() => currentStep.value?.swapping || [])
const sorted = computed(() => currentStep.value?.sorted || [])

const treeRoot = ref<TreeNode | null>(null)
const treeNodes = ref<TreeNodeData[]>([])
const visitedNodes = computed<number[]>(() => {
  const visited = currentStep.value?.variables?.visited
  if (Array.isArray(visited)) {
    return visited as number[]
  }
  return []
})
const currentNode = computed(() => {
  const visited = visitedNodes.value
  if (visited.length > 0) {
    return visited[visited.length - 1]
  }
  return null
})

function getDefaultCode(): string {
  if (algorithmType.value === 1) {
    return sortAlgorithms[algorithm.value as SortAlgorithmKey]?.code || ''
  } else {
    return treeAlgorithms[algorithm.value as TreeAlgorithmKey]?.code || ''
  }
}

function getDefaultInput(): string {
  if (algorithmType.value === 1) {
    return '5, 3, 8, 1, 2, 7, 4, 6'
  } else {
    return '1, 2, 3, 4, 5, 6, 7'
  }
}

function loadTemplate() {
  code.value = getDefaultCode()
  customInput.value = getDefaultInput()
}

async function loadTemplateFromServer() {
  const templateId = route.query.template_id
  if (templateId) {
    try {
      const res = await getTemplateDetail(Number(templateId))
      if (res.data) {
        code.value = res.data.template_code
        algorithmType.value = res.data.algorithm_type as 1 | 2
      }
    } catch (e) {
      console.error('加载模板失败', e)
    }
  }
}

async function runCode() {
  isRunning.value = true
  executionResult.value = ''

  try {
    if (algorithmType.value === 1) {
      const array = customInput.value
        .split(',')
        .map((s) => parseInt(s.trim()))
        .filter((n) => !isNaN(n))

      const result = await sandbox.executeSortCode(code.value, array)

      if (result.success) {
        const resultArray = Array.isArray(result.result) ? result.result : []
        executionResult.value = `执行成功！排序结果: [${resultArray.join(', ')}]`
        if (result.steps && result.steps.length > 0) {
          setSteps(result.steps)
          reset()
          nextTick(() => render())
        }
      } else {
        executionResult.value = `执行失败: ${result.error}`
      }
    } else {
      const nodes = customInput.value.split(',').map((s) => {
        const val = s.trim()
        const num = parseInt(val)
        return isNaN(num) ? null : num
      })

      const result = await sandbox.executeTreeCode(code.value, nodes)

      if (result.success) {
        const resultArray = Array.isArray(result.result) ? result.result : []
        executionResult.value = `执行成功！遍历结果: [${resultArray.join(', ')}]`
        if (result.steps && result.steps.length > 0) {
          setSteps(result.steps)
          reset()
          buildTreeFromInput()
          nextTick(() => render())
        }
      } else {
        executionResult.value = `执行失败: ${result.error}`
      }
    }
  } catch (e) {
    if (e instanceof Error) {
      executionResult.value = `执行错误: ${e.message}`
    } else {
      executionResult.value = '执行错误'
    }
  } finally {
    isRunning.value = false
  }
}

async function handleSaveCode() {
  if (!saveName.value) {
    alert('请输入保存名称')
    return
  }

  let templateId = 1
  
  if (route.query.template_id) {
    templateId = Number(route.query.template_id)
  } else {
    const matchedTemplate = templates.value.find(t => 
      t.algorithm_type === algorithmType.value && 
      t.algorithm_code === algorithm.value
    )
    if (matchedTemplate) {
      templateId = matchedTemplate.template_id
    }
  }

  try {
    await saveCode({
      template_id: templateId,
      user_code: code.value,
      save_name: saveName.value,
      description: saveDescription.value,
    })
    showSaveDialog.value = false
    saveName.value = ''
    saveDescription.value = ''
    loadSavedCodes()
    alert('保存成功！')
  } catch (e) {
    alert('保存失败')
  }
}

async function loadSavedCodes() {
  try {
    const res = await getCodeList()
    savedCodes.value = res.data || []
  } catch (e) {
    console.error('加载保存的代码失败', e)
  }
}

function loadSavedCode(savedCode: CodeRecord) {
  code.value = savedCode.user_code
  
  if (savedCode.template?.algorithm_type) {
    algorithmType.value = savedCode.template.algorithm_type as 1 | 2
  }
  
  const matchedTemplate = templates.value.find(t => 
    t.template_id === savedCode.template_id
  )
  if (matchedTemplate) {
    algorithm.value = matchedTemplate.algorithm_code
  }
  
  setSteps([])
  reset()
  executionResult.value = ''
  treeNodes.value = []
  treeRoot.value = null
  
  nextTick(() => {
    setTimeout(() => {
      if (algorithmType.value === 2) {
        buildTreeFromInput()
      }
      render()
    }, 100)
  })
}

async function handleDeleteCode(recordId: number) {
  if (confirm('确定要删除这个代码记录吗？')) {
    try {
      await deleteCode(recordId)
      loadSavedCodes()
    } catch (e) {
      alert('删除失败')
    }
  }
}

function render() {
  if (!renderer) return

  renderer.clear()

  if (algorithmType.value === 1) {
    const inputArray = customInput.value
      .split(',')
      .map((s) => parseInt(s.trim()))
      .filter((n) => !isNaN(n))
    
    const stepArray = currentStep.value?.variables?.array || inputArray
    
    if (stepArray.length > 0) {
      renderer.drawBars(stepArray, comparing.value, swapping.value, sorted.value)
    } else {
      const defaultArray = [5, 3, 8, 1, 2, 7, 4, 6]
      renderer.drawBars(defaultArray, [], [], [])
    }
  } else {
    if (treeNodes.value.length === 0) {
      buildTreeFromInput()
    }
    
    if (treeNodes.value.length === 0) return

    treeNodes.value.forEach((node) => {
      if (node.left) {
        renderer!.drawLine(node.x, node.y + 24, node.left.x, node.left.y - 24, '#64748b')
      }
      if (node.right) {
        renderer!.drawLine(node.x, node.y + 24, node.right.x, node.right.y - 24, '#64748b')
      }
    })

    treeNodes.value.forEach((node) => {
      const isVisited = visitedNodes.value.includes(Number(node.value))
      const isCurrent = currentNode.value === node.value

      renderer!.drawTreeNode(node.x, node.y, node.value, isVisited, isCurrent)
    })
  }
}

function buildTreeFromInput() {
  const values = customInput.value.split(',').map((s) => {
    const num = parseInt(s.trim())
    return isNaN(num) ? null : num
  })
  treeRoot.value = createBinaryTree(values)
  updateTreePositions()
}

function updateTreePositions() {
  if (!canvasRef.value) {
    treeNodes.value = []
    return
  }

  if (!treeRoot.value) {
    treeNodes.value = []
    return
  }

  const rect = canvasRef.value.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) {
    return
  }
  
  treeNodes.value = calculateTreePositions(treeRoot.value, rect.width, rect.height)
}

watch([algorithmType, algorithm], () => {
  code.value = getDefaultCode()
  customInput.value = getDefaultInput()
  setSteps([])
  reset()
  executionResult.value = ''
  treeNodes.value = []
  treeRoot.value = null
  
  nextTick(() => {
    setTimeout(() => {
      if (algorithmType.value === 2) {
        buildTreeFromInput()
      }
      render()
    }, 100)
  })
})

watch(currentStep, () => {
  render()
})

function handleResize() {
  if (renderer) {
    renderer.resize()
    if (algorithmType.value === 2) {
      updateTreePositions()
    }
    render()
  }
}

async function loadTemplates() {
  try {
    const res = await getTemplateList()
    templates.value = res.data || []
  } catch (e) {
    console.error('加载模板列表失败', e)
  }
}

onMounted(() => {
  loadTemplates()
  loadTemplateFromServer()
  loadTemplate()
  loadSavedCodes()

  if (canvasRef.value) {
    renderer = new CanvasRenderer(canvasRef.value)
    if (algorithmType.value === 2) {
      nextTick(() => {
        buildTreeFromInput()
        render()
      })
    } else {
      nextTick(() => render())
    }
  }

  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (renderer) {
    renderer.destroy()
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <router-link to="/" class="text-xl font-bold text-primary-600 hover:text-primary-700">
            代码折纸
          </router-link>
          <h1 class="text-lg font-semibold text-gray-900">代码编辑器</h1>
          <router-link to="/" class="text-gray-600 hover:text-gray-800">返回首页</router-link>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-white rounded-xl shadow-lg p-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-semibold text-gray-900">代码编辑</h2>
              <div class="flex items-center gap-4">
                <select
                  v-model="algorithmType"
                  class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option :value="1">排序算法</option>
                  <option :value="2">二叉树遍历</option>
                </select>
                <select
                  v-model="algorithm"
                  class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option v-for="opt in algorithmOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
            </div>

            <div class="h-96 border border-gray-200 rounded-lg overflow-hidden">
              <CodeEditor ref="editorRef" v-model="code" language="javascript" />
            </div>

            <div class="mt-4 flex items-center gap-4">
              <div class="flex-1">
                <label class="block text-sm text-gray-600 mb-1">输入数据</label>
                <input
                  v-model="customInput"
                  type="text"
                  placeholder="如: 5, 3, 8, 1, 2"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div class="flex gap-2 pt-6">
                <button
                  :disabled="isRunning"
                  class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50"
                  @click="runCode"
                >
                  {{ isRunning ? '运行中...' : '运行' }}
                </button>
                <button
                  class="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200"
                  @click="showSaveDialog = true"
                >
                  保存
                </button>
                <button
                  class="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200"
                  @click="loadTemplate"
                >
                  重置模板
                </button>
              </div>
            </div>

            <div v-if="executionResult" class="mt-4 p-4 bg-gray-50 rounded-lg">
              <div class="text-sm text-gray-600">执行结果</div>
              <div class="mt-1 text-gray-900">{{ executionResult }}</div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">可视化预览</h2>
            <div class="relative bg-gray-50 rounded-lg" style="height: 280px">
              <canvas ref="canvasRef" class="w-full h-full"></canvas>
            </div>

            <div class="mt-4 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-sm text-gray-600">进度:</span>
                <div class="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-primary-600 transition-all duration-300"
                    :style="{ width: `${progress}%` }"
                  ></div>
                </div>
                <span class="text-sm text-gray-600">{{ Math.round(progress) }}%</span>
              </div>
              <div class="text-sm text-gray-600">
                步骤: {{ currentStepIndex + 1 }} / {{ steps.length }}
              </div>
            </div>

            <div class="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                v-if="!isPlaying"
                :disabled="isComplete || steps.length === 0"
                class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                @click="play"
              >
                播放
              </button>
              <button
                v-else
                class="bg-warning text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
                @click="pause"
              >
                暂停
              </button>
              <button
                :disabled="currentStepIndex <= 0"
                class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                @click="prevStep"
              >
                上一步
              </button>
              <button
                :disabled="isComplete"
                class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                @click="nextStep"
              >
                下一步
              </button>
              <button
                class="bg-danger text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
                @click="reset"
              >
                重置
              </button>
              <div class="flex items-center gap-2">
                <span class="text-gray-600 text-sm">速度:</span>
                <select
                  :value="speed"
                  class="border border-gray-300 rounded px-2 py-1 text-sm"
                  @change="setSpeed(Number(($event.target as HTMLSelectElement).value))"
                >
                  <option v-for="s in speedOptions" :key="s" :value="s">{{ s }}x</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-6">
          <div class="bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">我的代码</h2>
            <div v-if="savedCodes.length === 0" class="text-gray-400 text-center py-8">
              暂无保存的代码
            </div>
            <div v-else class="space-y-3">
              <div
                v-for="saved in savedCodes"
                :key="saved.record_id"
                class="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"
                @click="loadSavedCode(saved)"
              >
                <div class="font-medium text-gray-900">{{ saved.save_name || '未命名' }}</div>
                <div class="text-sm text-gray-500 mt-1">{{ saved.create_time }}</div>
                <button
                  class="mt-2 text-sm text-danger hover:opacity-80"
                  @click.stop="handleDeleteCode(saved.record_id)"
                >
                  删除
                </button>
              </div>
            </div>
          </div>

          <div v-if="currentStep" class="bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">当前步骤</h2>
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-sm text-gray-500">操作</div>
              <div class="text-gray-900">{{ currentStep.message }}</div>
            </div>
            <div class="mt-3 text-sm text-gray-600">
              步骤: {{ currentStepIndex + 1 }} / {{ steps.length }}
            </div>
          </div>
        </div>
      </div>
    </main>

    <div
      v-if="showSaveDialog"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-xl p-6 w-96">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">保存代码</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm text-gray-600 mb-1">名称</label>
            <input
              v-model="saveName"
              type="text"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="输入保存名称"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-600 mb-1">描述（可选）</label>
            <textarea
              v-model="saveDescription"
              rows="3"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="输入描述"
            ></textarea>
          </div>
        </div>
        <div class="mt-6 flex justify-end gap-3">
          <button
            class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            @click="showSaveDialog = false"
          >
            取消
          </button>
          <button
            class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            @click="handleSaveCode"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
