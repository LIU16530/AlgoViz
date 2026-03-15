import { ref, computed, onUnmounted } from 'vue'
import type { AlgorithmStep } from '@/types/algorithm'

export function useAlgorithmPlayer() {
  const steps = ref<AlgorithmStep[]>([])
  const currentStepIndex = ref(-1)
  const isPlaying = ref(false)
  const speed = ref(1)
  const breakpoints = ref<Set<number>>(new Set())

  let animationFrame: number | null = null
  let lastTime = 0
  const baseInterval = 500

  const currentStep = computed(() => {
    if (currentStepIndex.value < 0 || currentStepIndex.value >= steps.value.length) {
      return null
    }
    return steps.value[currentStepIndex.value]
  })

  const isComplete = computed(() => currentStepIndex.value >= steps.value.length - 1)
  const progress = computed(() => {
    if (steps.value.length === 0) return 0
    return ((currentStepIndex.value + 1) / steps.value.length) * 100
  })

  function setSteps(newSteps: AlgorithmStep[]) {
    stop()
    steps.value = newSteps
    currentStepIndex.value = -1
  }

  function nextStep(): AlgorithmStep | null {
    if (currentStepIndex.value < steps.value.length - 1) {
      currentStepIndex.value++
      const step = steps.value[currentStepIndex.value]

      if (breakpoints.value.has(step.lineNumber)) {
        stop()
      }

      return step
    }
    stop()
    return null
  }

  function prevStep(): AlgorithmStep | null {
    if (currentStepIndex.value > 0) {
      currentStepIndex.value--
      return steps.value[currentStepIndex.value]
    }
    return null
  }

  function goToStep(index: number): AlgorithmStep | null {
    if (index >= 0 && index < steps.value.length) {
      currentStepIndex.value = index
      return steps.value[currentStepIndex.value]
    }
    return null
  }

  function toggleBreakpoint(lineNumber: number) {
    if (breakpoints.value.has(lineNumber)) {
      breakpoints.value.delete(lineNumber)
    } else {
      breakpoints.value.add(lineNumber)
    }
  }

  function hasBreakpoint(lineNumber: number): boolean {
    return breakpoints.value.has(lineNumber)
  }

  function setSpeed(newSpeed: number) {
    speed.value = Math.max(0.25, Math.min(8, newSpeed))
  }

  function animate(timestamp: number) {
    if (!isPlaying.value) return

    const interval = baseInterval / speed.value

    if (timestamp - lastTime >= interval) {
      lastTime = timestamp

      if (currentStepIndex.value < steps.value.length - 1) {
        nextStep()
        animationFrame = requestAnimationFrame(animate)
      } else {
        stop()
      }
    } else {
      animationFrame = requestAnimationFrame(animate)
    }
  }

  function play() {
    if (steps.value.length === 0) return

    isPlaying.value = true
    lastTime = performance.now()
    animationFrame = requestAnimationFrame(animate)
  }

  function stop() {
    isPlaying.value = false
    if (animationFrame) {
      cancelAnimationFrame(animationFrame)
      animationFrame = null
    }
  }

  function pause() {
    stop()
  }

  function reset() {
    stop()
    currentStepIndex.value = -1
  }

  onUnmounted(() => {
    stop()
  })

  return {
    steps,
    currentStepIndex,
    currentStep,
    isPlaying,
    isComplete,
    progress,
    speed,
    breakpoints,
    setSteps,
    nextStep,
    prevStep,
    goToStep,
    toggleBreakpoint,
    hasBreakpoint,
    setSpeed,
    play,
    pause,
    stop,
    reset,
  }
}
