<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { CanvasRenderer } from '@/utils/canvas'
import { sortAlgorithms, type SortAlgorithmKey } from '@/utils/sortAlgorithms'
import { useAlgorithmPlayer } from '@/composables/useAlgorithmPlayer'

const canvasRef = ref<HTMLCanvasElement | null>(null)
let renderer: CanvasRenderer | null = null

const algorithm = ref<SortAlgorithmKey>('bubble')
const array = ref<number[]>([])
const customArray = ref('')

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

const algorithms = Object.entries(sortAlgorithms).map(([key, value]) => ({
  value: key,
  label: value.name,
}))

const currentCode = computed(() => sortAlgorithms[algorithm.value].code)

const comparing = computed(() => currentStep.value?.comparing || [])
const swapping = computed(() => currentStep.value?.swapping || [])
const sorted = computed(() => currentStep.value?.sorted || [])

function generateArray() {
  const newArray = Array.from({ length: 10 }, () => Math.floor(Math.random() * 50) + 1)
  array.value = newArray
  initSteps()
}

function parseCustomArray() {
  try {
    const parsed = customArray.value
      .split(',')
      .map((s) => parseInt(s.trim()))
      .filter((n) => !isNaN(n))
    if (parsed.length > 0) {
      array.value = parsed
      initSteps()
    }
  } catch (e) {
    console.error('解析数组失败')
  }
}

function initSteps() {
  const generator = sortAlgorithms[algorithm.value].generateSteps
  setSteps(generator(array.value))
  reset()
  if (renderer) {
    renderer.clearCache()
  }
  render()
}

function render() {
  if (!renderer || array.value.length === 0) return

  const stepArray = currentStep.value?.variables?.array || array.value
  renderer.drawBars(stepArray, comparing.value, swapping.value, sorted.value)
}

function handleResize() {
  if (renderer) {
    renderer.resize()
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
    generateArray()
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
          <h1 class="text-lg font-semibold text-gray-900">排序算法可视化</h1>
          <router-link to="/" class="text-gray-600 hover:text-gray-800">返回首页</router-link>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid lg:grid-cols-2 gap-8">
        <div class="space-y-6">
          <div class="bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">算法选择</h2>
            <div class="flex flex-wrap items-center gap-4">
              <select
                v-model="algorithm"
                class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-[140px]"
              >
                <option v-for="algo in algorithms" :key="algo.value" :value="algo.value">
                  {{ algo.label }}
                </option>
              </select>
              <button
                class="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                @click="generateArray"
              >
                随机生成
              </button>
            </div>
            <div class="mt-4">
              <label class="block text-sm text-gray-600 mb-2">自定义数组（逗号分隔）</label>
              <div class="flex gap-2">
                <input
                  v-model="customArray"
                  type="text"
                  placeholder="如: 5, 3, 8, 1, 2"
                  class="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                  @click="parseCustomArray"
                >
                  应用
                </button>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-lg p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">可视化区域</h2>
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
                <div class="text-sm text-gray-500 mb-2">变量状态</div>
                <div v-if="currentStep?.variables" class="space-y-2">
                  <div
                    v-for="(value, key) in currentStep.variables"
                    :key="key"
                    class="flex items-center gap-2"
                  >
                    <span class="text-sm font-medium text-gray-600 w-16">{{ key }}:</span>
                    <span
                      v-if="Array.isArray(value)"
                      class="flex flex-wrap gap-1"
                    >
                      <span
                        v-for="(item, idx) in value"
                        :key="idx"
                        class="px-2 py-0.5 rounded text-sm font-mono"
                        :class="[
                          comparing.includes(idx) ? 'bg-warning text-white' : '',
                          swapping.includes(idx) ? 'bg-danger text-white' : '',
                          sorted.includes(idx) ? 'bg-success text-white' : '',
                          !comparing.includes(idx) && !swapping.includes(idx) && !sorted.includes(idx) ? 'bg-gray-200 text-gray-700' : ''
                        ]"
                      >
                        {{ item }}
                      </span>
                    </span>
                    <span
                      v-else
                      class="px-2 py-0.5 bg-primary-100 text-primary-700 rounded text-sm font-mono"
                    >
                      {{ value }}
                    </span>
                  </div>
                </div>
                <pre v-else class="text-sm text-gray-700 overflow-auto">{{
                  JSON.stringify(currentStep?.variables, null, 2)
                }}</pre>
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
                <div class="w-6 h-6 rounded bg-primary-500"></div>
                <span class="text-sm text-gray-600">默认</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 rounded bg-warning"></div>
                <span class="text-sm text-gray-600">比较中</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 rounded bg-danger"></div>
                <span class="text-sm text-gray-600">交换中</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 rounded bg-success"></div>
                <span class="text-sm text-gray-600">已排序</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
