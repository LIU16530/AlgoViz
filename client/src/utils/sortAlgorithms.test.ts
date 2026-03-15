import { describe, it, expect } from 'vitest'
import type { AlgorithmStep } from '@/types/algorithm'
import {
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  generateInsertionSortSteps,
  generateQuickSortSteps,
  generateMergeSortSteps,
} from './sortAlgorithms'

describe('排序算法步骤生成器', () => {
  const testArray = [5, 3, 8, 1, 2]
  const sortedArray = [1, 2, 3, 5, 8]

  describe('冒泡排序', () => {
    it('应该生成正确的步骤序列', () => {
      const steps = generateBubbleSortSteps([...testArray])

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[0].action).toBe('enter')
      expect(steps[0].message).toContain('冒泡排序')
    })

    it('最终数组应该是排序好的', () => {
      const steps = generateBubbleSortSteps([...testArray])
      const lastStep = steps[steps.length - 1]

      expect(lastStep.action).toBe('complete')
      expect(lastStep.variables.array).toEqual(sortedArray)
    })

    it('应该包含比较操作', () => {
      const steps = generateBubbleSortSteps([...testArray])
      const compareSteps = steps.filter((s) => s.action === 'compare')

      expect(compareSteps.length).toBeGreaterThan(0)
    })

    it('应该包含交换操作', () => {
      const steps = generateBubbleSortSteps([...testArray])
      const swapSteps = steps.filter((s) => s.action === 'swap')

      expect(swapSteps.length).toBeGreaterThan(0)
    })

    it('空数组应该返回完成步骤', () => {
      const steps = generateBubbleSortSteps([])

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[steps.length - 1].action).toBe('complete')
    })

    it('单元素数组应该返回完成步骤', () => {
      const steps = generateBubbleSortSteps([1])

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[steps.length - 1].variables.array).toEqual([1])
    })
  })

  describe('选择排序', () => {
    it('应该生成正确的步骤序列', () => {
      const steps = generateSelectionSortSteps([...testArray])

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[0].action).toBe('enter')
      expect(steps[0].message).toContain('选择排序')
    })

    it('最终数组应该是排序好的', () => {
      const steps = generateSelectionSortSteps([...testArray])
      const lastStep = steps[steps.length - 1]

      expect(lastStep.action).toBe('complete')
      expect(lastStep.variables.array).toEqual(sortedArray)
    })

    it('应该包含最小值索引更新', () => {
      const steps = generateSelectionSortSteps([...testArray])
      const assignSteps = steps.filter((s) => s.action === 'assign')

      expect(assignSteps.length).toBeGreaterThan(0)
    })
  })

  describe('插入排序', () => {
    it('应该生成正确的步骤序列', () => {
      const steps = generateInsertionSortSteps([...testArray])

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[0].action).toBe('enter')
      expect(steps[0].message).toContain('插入排序')
    })

    it('最终数组应该是排序好的', () => {
      const steps = generateInsertionSortSteps([...testArray])
      const lastStep = steps[steps.length - 1]

      expect(lastStep.action).toBe('complete')
      expect(lastStep.variables.array).toEqual(sortedArray)
    })

    it('已排序数组应该只需要少量步骤', () => {
      const sortedInput = [1, 2, 3, 4, 5]
      const steps = generateInsertionSortSteps([...sortedInput])

      const swapSteps = steps.filter((s) => s.action === 'swap')
      expect(swapSteps.length).toBe(0)
    })
  })

  describe('快速排序', () => {
    it('应该生成正确的步骤序列', () => {
      const steps = generateQuickSortSteps([...testArray])

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[0].action).toBe('enter')
      expect(steps[0].message).toContain('快速排序')
    })

    it('最终数组应该是排序好的', () => {
      const steps = generateQuickSortSteps([...testArray])
      const lastStep = steps[steps.length - 1]

      expect(lastStep.action).toBe('complete')
      expect(lastStep.variables.array).toEqual(sortedArray)
    })

    it('应该包含基准元素选择', () => {
      const steps = generateQuickSortSteps([...testArray])
      const pivotSteps = steps.filter((s) => s.message?.includes('基准'))

      expect(pivotSteps.length).toBeGreaterThan(0)
    })
  })

  describe('归并排序', () => {
    it('应该生成正确的步骤序列', () => {
      const steps = generateMergeSortSteps([...testArray])

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[0].action).toBe('enter')
      expect(steps[0].message).toContain('归并排序')
    })

    it('最终数组应该是排序好的', () => {
      const steps = generateMergeSortSteps([...testArray])
      const lastStep = steps[steps.length - 1]

      expect(lastStep.action).toBe('complete')
      expect(lastStep.variables.array).toEqual(sortedArray)
    })

    it('应该包含合并操作', () => {
      const steps = generateMergeSortSteps([...testArray])
      const mergeSteps = steps.filter((s: AlgorithmStep) => s.message?.includes('合并'))

      expect(mergeSteps.length).toBeGreaterThan(0)
    })
  })

  describe('所有排序算法对比', () => {
    const algorithms = [
      { name: '冒泡排序', fn: generateBubbleSortSteps },
      { name: '选择排序', fn: generateSelectionSortSteps },
      { name: '插入排序', fn: generateInsertionSortSteps },
      { name: '快速排序', fn: generateQuickSortSteps },
      { name: '归并排序', fn: generateMergeSortSteps },
    ]

    algorithms.forEach(({ name, fn }) => {
      it(`${name}应该正确排序逆序数组`, () => {
        const reverseArray = [5, 4, 3, 2, 1]
        const steps = fn([...reverseArray])
        const lastStep = steps[steps.length - 1]

        expect(lastStep.variables.array).toEqual([1, 2, 3, 4, 5])
      })

      it(`${name}应该正确排序重复元素数组`, () => {
        const dupArray = [3, 1, 2, 3, 1]
        const steps = fn([...dupArray])
        const lastStep = steps[steps.length - 1]

        expect(lastStep.variables.array).toEqual([1, 1, 2, 3, 3])
      })
    })
  })
})
