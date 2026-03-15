import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AlgorithmStep } from '@/types'

export const useAlgorithmStore = defineStore('algorithm', () => {
  const steps = ref<AlgorithmStep[]>([])
  const currentStepIndex = ref(-1)
  const isPlaying = ref(false)
  const speed = ref(1)
  const breakpoints = ref<Set<number>>(new Set())

  const currentStep = computed(() => {
    if (currentStepIndex.value < 0 || currentStepIndex.value >= steps.value.length) {
      return null
    }
    return steps.value[currentStepIndex.value]
  })

  const isComplete = computed(() => currentStepIndex.value >= steps.value.length - 1)

  function setSteps(newSteps: AlgorithmStep[]) {
    steps.value = newSteps
    currentStepIndex.value = -1
    isPlaying.value = false
  }

  function nextStep(): AlgorithmStep | null {
    if (currentStepIndex.value < steps.value.length - 1) {
      currentStepIndex.value++
      return steps.value[currentStepIndex.value]
    }
    isPlaying.value = false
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

  function play() {
    isPlaying.value = true
  }

  function pause() {
    isPlaying.value = false
  }

  function reset() {
    currentStepIndex.value = -1
    isPlaying.value = false
  }

  return {
    steps,
    currentStepIndex,
    currentStep,
    isPlaying,
    isComplete,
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
    reset,
  }
})
