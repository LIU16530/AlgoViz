<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { CanvasRenderer } from '@/utils/canvas'
import {
  treeAlgorithms,
  createBinaryTree,
  calculateTreePositions,
  type TreeAlgorithmKey,
  type TreeNode,
} from '@/utils/treeAlgorithms'
import { useAlgorithmPlayer } from '@/composables/useAlgorithmPlayer'
import type { TreeNodeData } from '@/types/algorithm'

const canvasRef = ref<HTMLCanvasElement | null>(null)
let renderer: CanvasRenderer | null = null

const algorithm = ref<TreeAlgorithmKey>('preorder')
const inputValue = ref('1,2,3,4,5,6,7')
const treeRoot = ref<TreeNode | null>(null)
const treeNodes = ref<TreeNodeData[]>([])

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
  setSpeed,
  play,
  pause,
  reset,
} = useAlgorithmPlayer()

const algorithms = Object.entries(treeAlgorithms).map(([key, value]) => ({
  value: key,
  label: value.name,
}))

const currentCode = computed(() => treeAlgorithms[algorithm.value].code)

const visitedNodes = computed(() => {
  if (!currentStep.value?.variables?.visited) return []
  return currentStep.value.variables.visited
})

const currentNode = computed(() => {
  return currentStep.value?.variables?.node || null
})

const stack = computed(() => {
  if (!currentStep.value?.variables?.stack) return []
  return currentStep.value.variables.stack
})

function buildTreeFromInput() {
  const values = inputValue.value.split(',').map((s) => {
    const num = parseInt(s.trim())
    return isNaN(num) ? null : num
  })
  treeRoot.value = createBinaryTree(values)
  updateTreePositions()
  initSteps()
}

function updateTreePositions() {
  if (!canvasRef.value || !treeRoot.value) return

  const rect = canvasRef.value.getBoundingClientRect()
  treeNodes.value = calculateTreePositions(treeRoot.value, rect.width, rect.height)
}

function initSteps() {
  if (!treeRoot.value) return

  updateTreePositions()
  const generator = treeAlgorithms[algorithm.value].generateSteps
  setSteps(generator(treeRoot.value))
  reset()
  render()
}

function render() {
  if (!renderer || treeNodes.value.length === 0) return

  renderer.clear()

  treeNodes.value.forEach((node) => {
    if (node.left) {
      renderer!.drawLine(node.x, node.y + 24, node.left.x, node.left.y - 24, '#64748b')
    }
    if (node.right) {
      renderer!.drawLine(node.x, node.y + 24, node.right.x, node.right.y - 24, '#64748b')
    }
  })

  treeNodes.value.forEach((node) => {
    const isVisited = visitedNodes.value.includes(node.value)
    const isCurrent = currentNode.value === node.value

    renderer!.drawTreeNode(node.x, node.y, node.value, isVisited, isCurrent)
  })
}

function handleResize() {
  if (renderer) {
    renderer.resize()
    updateTreePositions()
    render()
  }
}

watch([currentStep, algorithm], () => {
  nextTick(render)
})

watch(algorithm, () => {
  initSteps()
})

onMounted(() => {
  if (canvasRef.value) {
    renderer = new CanvasRenderer(canvasRef.value)
    buildTreeFromInput()
    window.addEventListener('resize', handleResize)
  }
})

onUnmounted(() => {
  if (renderer) {
    renderer.destroy()
  }
  window.removeEventListener('resize', handleResize)
})

const speedOptions = [0.5, 1, 2, 4, 8]
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <router-link to="/" class="text-xl font-bold text-primary-600 hover:text-primary-700">
            代码折纸
          </router-link>
          <h1 class="text-lg font-semibold text-gray-900">二叉树遍历可视化</h1>
          <router-link to="/" class="text-gray-600 hover:text-gray-800">返回首页</router-link>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid lg:grid-cols-2 gap-8">
        <div class="space-y-6">
          <div class="bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">遍历方式</h2>
            <div class="flex flex-wrap items-center gap-4">
              <select
                v-model="algorithm"
                class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-[140px]"
              >
                <option v-for="algo in algorithms" :key="algo.value" :value="algo.value">
                  {{ algo.label }}
                </option>
              </select>
            </div>
            <div class="mt-4">
              <label class="block text-sm text-gray-600 mb-2"
                >节点值（层序，逗号分隔，null表示空）</label
              >
              <div class="flex gap-2">
                <input
                  v-model="inputValue"
                  type="text"
                  placeholder="如: 1,2,3,4,5,6,7"
                  class="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                  @click="buildTreeFromInput"
                >
                  构建
                </button>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">可视化区域</h2>
            <div class="relative bg-gray-50 rounded-lg" style="height: 320px">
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
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">控制面板</h2>
            <div class="flex flex-wrap items-center justify-center gap-3">
              <button
                v-if="!isPlaying"
                :disabled="isComplete"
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
            <h2 class="text-lg font-semibold text-gray-900 mb-4">当前状态</h2>
            <div v-if="currentStep" class="space-y-4">
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="text-sm text-gray-500 mb-1">当前操作</div>
                <div class="text-lg font-medium text-gray-900">{{ currentStep.message }}</div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div class="bg-gray-50 rounded-lg p-4">
                  <div class="text-sm text-gray-500 mb-1">动作类型</div>
                  <div class="text-lg font-medium text-primary-600">{{ currentStep.action }}</div>
                </div>
                <div class="bg-gray-50 rounded-lg p-4">
                  <div class="text-sm text-gray-500 mb-1">代码行号</div>
                  <div class="text-lg font-medium text-gray-900">
                    第 {{ currentStep.lineNumber }} 行
                  </div>
                </div>
              </div>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="text-sm text-gray-500 mb-2">已访问节点</div>
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="(val, idx) in visitedNodes"
                    :key="idx"
                    class="px-2 py-1 bg-success text-white rounded text-sm"
                  >
                    {{ val }}
                  </span>
                  <span v-if="visitedNodes.length === 0" class="text-gray-400 text-sm">暂无</span>
                </div>
              </div>
              <div v-if="stack.length > 0" class="bg-gray-50 rounded-lg p-4">
                <div class="text-sm text-gray-500 mb-2">调用栈（栈帧可视化）</div>
                <div class="space-y-1">
                  <div
                    v-for="(val, idx) in [...stack].reverse()"
                    :key="idx"
                    class="flex items-center gap-2 p-2 rounded transition-all duration-300"
                    :class="idx === 0 ? 'bg-primary-100 border-2 border-primary-400' : 'bg-gray-200'"
                  >
                    <span class="text-xs text-gray-500 w-6">{{ stack.length - idx }}</span>
                    <span
                      class="px-3 py-1 rounded text-sm font-mono"
                      :class="idx === 0 ? 'bg-primary-500 text-white' : 'bg-gray-300 text-gray-700'"
                    >
                      {{ val }}()
                    </span>
                    <span v-if="idx === 0" class="text-xs text-primary-600 font-medium">
                      ← 栈顶
                    </span>
                  </div>
                </div>
                <div class="mt-2 text-xs text-gray-500">
                  栈深度: {{ stack.length }}
                </div>
              </div>
            </div>
            <div v-else class="text-gray-400 text-center py-8">点击"播放"或"下一步"开始</div>
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">代码</h2>
            <div
              class="bg-gray-900 rounded-lg p-4 font-mono text-sm text-gray-300 overflow-auto max-h-96"
            >
              <pre>{{ currentCode }}</pre>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">图例说明</h2>
            <div class="flex flex-wrap gap-4">
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 rounded-full bg-primary-500"></div>
                <span class="text-sm text-gray-600">未访问</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 rounded-full bg-warning"></div>
                <span class="text-sm text-gray-600">当前节点</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 rounded-full bg-success"></div>
                <span class="text-sm text-gray-600">已访问</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
