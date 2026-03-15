<script setup lang="ts">
import { ref, onMounted, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getShareDetail, type ShareDetail } from '@/api/share'
import { CanvasRenderer } from '@/utils/canvas'
import { useAlgorithmPlayer } from '@/composables/useAlgorithmPlayer'
import {
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  generateInsertionSortSteps,
  generateQuickSortSteps,
  generateMergeSortSteps,
} from '@/utils/sortAlgorithms'
import {
  generatePreorderSteps,
  generateInorderSteps,
  generatePostorderSteps,
  generateLevelorderSteps,
} from '@/utils/treeAlgorithms'
import type { AlgorithmStep } from '@/types/algorithm'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const error = ref('')
const caseData = ref<ShareDetail | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
let renderer: CanvasRenderer | null = null

const player = useAlgorithmPlayer()
const { steps, currentStep, currentStepIndex, isPlaying, progress, speed } = player

const config = ref({
  array: [] as number[],
  treeData: null as any,
})

const algorithmType = computed(() => {
  if (!caseData.value) return 0
  return caseData.value.template.algorithm_type
})

const algorithmName = computed(() => {
  if (!caseData.value) return ''
  return caseData.value.template.algorithm_name
})

const isSortAlgorithm = computed(() => algorithmType.value === 1)
const isTreeAlgorithm = computed(() => algorithmType.value === 2)

const sortAlgorithmKey = computed(() => {
  const name = algorithmName.value.toLowerCase()
  if (name.includes('bubble') || name.includes('冒泡')) return 'bubble'
  if (name.includes('selection') || name.includes('选择')) return 'selection'
  if (name.includes('insertion') || name.includes('插入')) return 'insertion'
  if (name.includes('quick') || name.includes('快速')) return 'quick'
  if (name.includes('merge') || name.includes('归并')) return 'merge'
  return 'bubble'
})

function parseConfig(customConfig: string) {
  try {
    const parsed = JSON.parse(customConfig)
    return {
      array: parsed.array || [5, 3, 8, 1, 2, 7, 4, 6],
      treeData: parsed.treeData || null,
    }
  } catch {
    return {
      array: [5, 3, 8, 1, 2, 7, 4, 6],
      treeData: null,
    }
  }
}

function generateSteps(): AlgorithmStep[] {
  const arr = config.value.array

  if (isSortAlgorithm.value) {
    switch (sortAlgorithmKey.value) {
      case 'bubble':
        return generateBubbleSortSteps(arr)
      case 'selection':
        return generateSelectionSortSteps(arr)
      case 'insertion':
        return generateInsertionSortSteps(arr)
      case 'quick':
        return generateQuickSortSteps(arr)
      case 'merge':
        return generateMergeSortSteps(arr)
      default:
        return generateBubbleSortSteps(arr)
    }
  } else if (isTreeAlgorithm.value && config.value.treeData) {
    const name = algorithmName.value.toLowerCase()
    if (name.includes('preorder') || name.includes('前序')) {
      return generatePreorderSteps(config.value.treeData)
    }
    if (name.includes('inorder') || name.includes('中序')) {
      return generateInorderSteps(config.value.treeData)
    }
    if (name.includes('postorder') || name.includes('后序')) {
      return generatePostorderSteps(config.value.treeData)
    }
    if (name.includes('level') || name.includes('层序')) {
      return generateLevelorderSteps(config.value.treeData)
    }
  }

  return generateBubbleSortSteps(arr)
}

function renderVisualization() {
  if (!renderer || !currentStep.value) return

  const step = currentStep.value

  if (isSortAlgorithm.value) {
    const array = step.variables.array || config.value.array
    const comparing = step.comparing || []
    const swapping = step.swapping || []
    const sorted = step.sorted || []

    renderer.drawBars(array, comparing, swapping, sorted)
  } else if (isTreeAlgorithm.value && config.value.treeData) {
    renderTree()
  }
}

function renderTree() {
  if (!renderer || !config.value.treeData) return

  const rect = canvasRef.value!.getBoundingClientRect()
  renderer.clear()

  const visited = currentStep.value?.variables.visited || []
  const current = currentStep.value?.variables.current

  function drawNode(node: any, x: number, y: number, level: number, xOffset: number) {
    if (!node) return

    const isVisited = visited.includes(node.value)
    const isCurrent = current === node.value

    const nodeRadius = 24
    const levelHeight = 80

    renderer!.drawTreeNode(x, y, node.value, isVisited, isCurrent)

    const nextXOffset = xOffset / 2
    const nextY = y + levelHeight

    if (node.left) {
      renderer!.drawLine(x, y + nodeRadius, x - xOffset, nextY - nodeRadius, '#64748b')
      drawNode(node.left, x - xOffset, nextY, level + 1, nextXOffset)
    }

    if (node.right) {
      renderer!.drawLine(x, y + nodeRadius, x + xOffset, nextY - nodeRadius, '#64748b')
      drawNode(node.right, x + xOffset, nextY, level + 1, nextXOffset)
    }
  }

  const startX = rect.width / 2
  const startY = 50
  const initialXOffset = Math.min(150, rect.width / 4)

  drawNode(config.value.treeData, startX, startY, 0, initialXOffset)
}

watch(currentStep, () => {
  nextTick(() => {
    renderVisualization()
  })
})

watch(speed, () => {
  player.setSpeed(speed.value)
})

async function loadShareData() {
  const shareCode = route.params.code as string
  if (!shareCode) {
    error.value = '无效的分享链接'
    loading.value = false
    return
  }

  try {
    const res = await getShareDetail(shareCode)
    if (res.code === 0) {
      caseData.value = res.data
      config.value = parseConfig(res.data.custom_config)

      await nextTick()
      initCanvas()

      const generatedSteps = generateSteps()
      player.setSteps(generatedSteps)
    } else {
      error.value = res.msg || '加载失败'
    }
  } catch (err: unknown) {
    console.error('加载分享案例失败:', err)
    if (err instanceof Error) {
      error.value = err.message || '加载失败，请稍后重试'
    } else {
      error.value = '加载失败，请稍后重试'
    }
  } finally {
    loading.value = false
  }
}

function initCanvas() {
  if (!canvasRef.value) return

  renderer = new CanvasRenderer(canvasRef.value)

  window.addEventListener('resize', handleResize)
}

function handleResize() {
  if (renderer && canvasRef.value) {
    renderer.resize()
    renderVisualization()
  }
}

function handlePlay() {
  if (isPlaying.value) {
    player.pause()
  } else {
    player.play()
  }
}

function handleReset() {
  player.reset()
  renderVisualization()
}

function handleSpeedChange(newSpeed: number) {
  speed.value = newSpeed
}

onMounted(() => {
  loadShareData()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <h1 class="text-xl font-bold text-primary-600">代码折纸 - 分享案例</h1>
          <router-link
            to="/"
            class="text-primary-600 hover:text-primary-700 flex items-center space-x-1"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <span>返回首页</span>
          </router-link>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div v-if="loading" class="flex items-center justify-center h-64">
        <div class="text-center">
          <div
            class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"
          ></div>
          <div class="text-gray-500">加载中...</div>
        </div>
      </div>

      <div v-else-if="error" class="flex items-center justify-center h-64">
        <div class="text-center">
          <svg
            class="w-16 h-16 mx-auto text-red-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <p class="text-red-500 mb-4">{{ error }}</p>
          <button
            class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            @click="router.push('/')"
          >
            返回首页
          </button>
        </div>
      </div>

      <div v-else class="space-y-6">
        <div class="bg-white rounded-xl shadow-lg p-6">
          <div class="flex justify-between items-start mb-4">
            <div>
              <h2 class="text-2xl font-bold text-gray-900">{{ caseData?.case_name }}</h2>
              <p class="text-gray-500 mt-1">{{ algorithmName }}</p>
            </div>
            <span
              class="px-3 py-1 rounded-full text-sm font-medium"
              :class="isSortAlgorithm ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'"
            >
              {{ isSortAlgorithm ? '排序算法' : '树遍历' }}
            </span>
          </div>

          <div class="mb-4">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm text-gray-500"
                >当前步骤: {{ currentStepIndex + 1 }} / {{ steps.length }}</span
              >
              <span class="text-sm text-gray-500">进度: {{ progress.toFixed(1) }}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="bg-primary-600 h-2 rounded-full transition-all duration-300"
                :style="{ width: `${progress}%` }"
              ></div>
            </div>
          </div>

          <div class="bg-gray-50 rounded-lg overflow-hidden mb-4">
            <canvas ref="canvasRef" class="w-full" style="height: 320px"></canvas>
          </div>

          <div v-if="currentStep" class="bg-gray-50 rounded-lg p-4 mb-4">
            <div class="flex items-start space-x-3">
              <div class="flex-shrink-0">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="{
                    'bg-yellow-100 text-yellow-800': currentStep.action === 'compare',
                    'bg-red-100 text-red-800': currentStep.action === 'swap',
                    'bg-blue-100 text-blue-800': currentStep.action === 'assign',
                    'bg-green-100 text-green-800':
                      currentStep.action === 'sorted' || currentStep.action === 'complete',
                    'bg-gray-100 text-gray-800': ![
                      'compare',
                      'swap',
                      'assign',
                      'sorted',
                      'complete',
                    ].includes(currentStep.action),
                  }"
                >
                  {{ currentStep.action }}
                </span>
              </div>
              <div class="flex-1">
                <p class="text-gray-900 font-medium">{{ currentStep.message }}</p>
                <p class="text-gray-500 text-sm mt-1 font-mono">{{ currentStep.codeFragment }}</p>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-2">
              <button
                :disabled="currentStepIndex <= 0"
                class="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                @click="player.prevStep()"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              <button
                class="p-3 rounded-full bg-primary-600 text-white hover:bg-primary-700 transition-colors"
                @click="handlePlay"
              >
                <svg
                  v-if="isPlaying"
                  class="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </button>

              <button
                :disabled="currentStepIndex >= steps.length - 1"
                class="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                @click="player.nextStep()"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>

              <button
                class="p-2 rounded-lg border border-gray-300 hover:bg-gray-100"
                @click="handleReset"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
            </div>

            <div class="flex items-center space-x-2">
              <span class="text-sm text-gray-500">速度:</span>
              <div class="flex items-center space-x-1">
                <button
                  v-for="s in [0.5, 1, 2, 4]"
                  :key="s"
                  class="px-3 py-1 text-sm rounded transition-colors"
                  :class="
                    speed === s
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  "
                  @click="handleSpeedChange(s)"
                >
                  {{ s }}x
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="caseData?.teaching_notes" class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <svg
              class="w-5 h-5 mr-2 text-primary-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            教学笔记
          </h3>
          <div class="prose prose-sm max-w-none text-gray-600">
            {{ caseData.teaching_notes }}
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <svg
              class="w-5 h-5 mr-2 text-primary-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
              />
            </svg>
            算法代码
          </h3>
          <pre
            class="bg-gray-900 text-gray-100 rounded-lg p-4 overflow-x-auto text-sm"
          ><code>{{ caseData?.template.template_code }}</code></pre>
        </div>

        <div class="text-center text-gray-500 text-sm py-4">
          <p>由 代码折纸 - 算法可视化练习平台 提供</p>
        </div>
      </div>
    </main>
  </div>
</template>
