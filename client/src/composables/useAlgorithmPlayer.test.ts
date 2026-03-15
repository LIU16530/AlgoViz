import { describe, it, expect, beforeEach } from 'vitest'
import { useAlgorithmPlayer } from './useAlgorithmPlayer'
import type { AlgorithmStep } from '@/types/algorithm'

describe('useAlgorithmPlayer', () => {
  let player: ReturnType<typeof useAlgorithmPlayer>

  const mockSteps: AlgorithmStep[] = [
    {
      stepId: 0,
      lineNumber: 1,
      codeFragment: 'step 1',
      variables: {},
      action: 'enter',
      message: '开始',
    },
    {
      stepId: 1,
      lineNumber: 2,
      codeFragment: 'step 2',
      variables: { i: 0 },
      action: 'compare',
      message: '比较',
    },
    {
      stepId: 2,
      lineNumber: 3,
      codeFragment: 'step 3',
      variables: { i: 1 },
      action: 'swap',
      message: '交换',
    },
    {
      stepId: 3,
      lineNumber: 4,
      codeFragment: 'step 4',
      variables: { i: 2 },
      action: 'complete',
      message: '完成',
    },
  ]

  beforeEach(() => {
    player = useAlgorithmPlayer()
  })

  describe('初始状态', () => {
    it('steps 应该为空数组', () => {
      expect(player.steps.value).toEqual([])
    })

    it('currentStepIndex 应该为 -1', () => {
      expect(player.currentStepIndex.value).toBe(-1)
    })

    it('isPlaying 应该为 false', () => {
      expect(player.isPlaying.value).toBe(false)
    })

    it('speed 应该为 1', () => {
      expect(player.speed.value).toBe(1)
    })

    it('progress 应该为 0', () => {
      expect(player.progress.value).toBe(0)
    })

    it('currentStep 应该为 null', () => {
      expect(player.currentStep.value).toBeNull()
    })
  })

  describe('setSteps', () => {
    it('应该正确设置步骤', () => {
      player.setSteps(mockSteps)

      expect(player.steps.value).toEqual(mockSteps)
    })

    it('设置步骤后应该重置 currentStepIndex', () => {
      player.setSteps(mockSteps)
      player.goToStep(2)
      player.setSteps(mockSteps)

      expect(player.currentStepIndex.value).toBe(-1)
    })

    it('设置步骤后应该停止播放', () => {
      player.setSteps(mockSteps)
      player.play()
      player.setSteps(mockSteps)

      expect(player.isPlaying.value).toBe(false)
    })
  })

  describe('nextStep', () => {
    beforeEach(() => {
      player.setSteps(mockSteps)
    })

    it('应该前进到下一步', () => {
      player.nextStep()

      expect(player.currentStepIndex.value).toBe(0)
    })

    it('应该返回当前步骤', () => {
      const step = player.nextStep()

      expect(step).toEqual(mockSteps[0])
    })

    it('到达最后一步后应该返回 null', () => {
      player.goToStep(mockSteps.length - 1)
      const step = player.nextStep()

      expect(step).toBeNull()
    })

    it('连续调用应该正确遍历所有步骤', () => {
      const visitedSteps: (AlgorithmStep | null)[] = []

      for (let i = 0; i <= mockSteps.length; i++) {
        visitedSteps.push(player.nextStep())
      }

      expect(visitedSteps.slice(0, mockSteps.length)).toEqual(mockSteps)
      expect(visitedSteps[mockSteps.length]).toBeNull()
    })
  })

  describe('prevStep', () => {
    beforeEach(() => {
      player.setSteps(mockSteps)
      player.goToStep(2)
    })

    it('应该后退到上一步', () => {
      player.prevStep()

      expect(player.currentStepIndex.value).toBe(1)
    })

    it('应该返回当前步骤', () => {
      const step = player.prevStep()

      expect(step).toEqual(mockSteps[1])
    })

    it('在第一步时应该返回 null', () => {
      player.goToStep(0)
      const step = player.prevStep()

      expect(step).toBeNull()
    })
  })

  describe('goToStep', () => {
    beforeEach(() => {
      player.setSteps(mockSteps)
    })

    it('应该跳转到指定步骤', () => {
      player.goToStep(2)

      expect(player.currentStepIndex.value).toBe(2)
    })

    it('应该返回指定步骤', () => {
      const step = player.goToStep(2)

      expect(step).toEqual(mockSteps[2])
    })

    it('无效索引应该返回 null', () => {
      const step = player.goToStep(-1)

      expect(step).toBeNull()
      expect(player.currentStepIndex.value).toBe(-1)
    })

    it('超出范围的索引应该返回 null', () => {
      const step = player.goToStep(100)

      expect(step).toBeNull()
    })
  })

  describe('reset', () => {
    beforeEach(() => {
      player.setSteps(mockSteps)
      player.goToStep(2)
      player.play()
    })

    it('应该重置 currentStepIndex', () => {
      player.reset()

      expect(player.currentStepIndex.value).toBe(-1)
    })

    it('应该停止播放', () => {
      player.reset()

      expect(player.isPlaying.value).toBe(false)
    })
  })

  describe('play/pause/stop', () => {
    beforeEach(() => {
      player.setSteps(mockSteps)
    })

    it('play 应该设置 isPlaying 为 true', () => {
      player.play()

      expect(player.isPlaying.value).toBe(true)
    })

    it('pause 应该设置 isPlaying 为 false', () => {
      player.play()
      player.pause()

      expect(player.isPlaying.value).toBe(false)
    })

    it('stop 应该设置 isPlaying 为 false', () => {
      player.play()
      player.stop()

      expect(player.isPlaying.value).toBe(false)
    })
  })

  describe('setSpeed', () => {
    it('应该正确设置速度', () => {
      player.setSpeed(2)

      expect(player.speed.value).toBe(2)
    })

    it('速度不能小于 0.25', () => {
      player.setSpeed(0.1)

      expect(player.speed.value).toBe(0.25)
    })

    it('速度不能大于 8', () => {
      player.setSpeed(10)

      expect(player.speed.value).toBe(8)
    })
  })

  describe('progress', () => {
    beforeEach(() => {
      player.setSteps(mockSteps)
    })

    it('初始进度应该为 0', () => {
      expect(player.progress.value).toBe(0)
    })

    it('第一步后进度应该是 25%', () => {
      player.nextStep()

      expect(player.progress.value).toBe(25)
    })

    it('最后一步后进度应该是 100%', () => {
      player.goToStep(mockSteps.length - 1)

      expect(player.progress.value).toBe(100)
    })
  })

  describe('isComplete', () => {
    beforeEach(() => {
      player.setSteps(mockSteps)
    })

    it('初始不应该完成', () => {
      expect(player.isComplete.value).toBe(false)
    })

    it('到达最后一步应该完成', () => {
      player.goToStep(mockSteps.length - 1)

      expect(player.isComplete.value).toBe(true)
    })
  })

  describe('breakpoints', () => {
    beforeEach(() => {
      player.setSteps(mockSteps)
    })

    it('应该能够添加断点', () => {
      player.toggleBreakpoint(2)

      expect(player.hasBreakpoint(2)).toBe(true)
    })

    it('应该能够移除断点', () => {
      player.toggleBreakpoint(2)
      player.toggleBreakpoint(2)

      expect(player.hasBreakpoint(2)).toBe(false)
    })

    it('未设置的断点应该返回 false', () => {
      expect(player.hasBreakpoint(5)).toBe(false)
    })
  })
})
