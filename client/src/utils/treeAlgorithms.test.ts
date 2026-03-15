import { describe, it, expect } from 'vitest'
import type { AlgorithmStep } from '@/types/algorithm'
import {
  generatePreorderSteps,
  generateInorderSteps,
  generatePostorderSteps,
  generateLevelorderSteps,
} from './treeAlgorithms'

describe('二叉树遍历步骤生成器', () => {
  const testTree = {
    value: 4,
    left: {
      value: 2,
      left: { value: 1, left: null, right: null },
      right: { value: 3, left: null, right: null },
    },
    right: {
      value: 6,
      left: { value: 5, left: null, right: null },
      right: { value: 7, left: null, right: null },
    },
  }

  describe('前序遍历', () => {
    it('应该生成正确的步骤序列', () => {
      const steps = generatePreorderSteps(testTree)

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[0].action).toBe('enter')
    })

    it('遍历顺序应该是 根-左-右', () => {
      const steps = generatePreorderSteps(testTree)
      const visitSteps = steps.filter((s: AlgorithmStep) => s.action === 'visit')
      const visitedOrder = visitSteps.map((s: AlgorithmStep) => s.variables.current)

      expect(visitedOrder).toEqual([4, 2, 1, 3, 6, 5, 7])
    })

    it('最终应该标记所有节点为已访问', () => {
      const steps = generatePreorderSteps(testTree)
      const lastStep = steps[steps.length - 1]

      expect(lastStep.action).toBe('complete')
      expect(lastStep.variables.visited).toHaveLength(7)
    })
  })

  describe('中序遍历', () => {
    it('应该生成正确的步骤序列', () => {
      const steps = generateInorderSteps(testTree)

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[0].action).toBe('enter')
    })

    it('遍历顺序应该是 左-根-右', () => {
      const steps = generateInorderSteps(testTree)
      const visitSteps = steps.filter((s: AlgorithmStep) => s.action === 'visit')
      const visitedOrder = visitSteps.map((s: AlgorithmStep) => s.variables.current)

      expect(visitedOrder).toEqual([1, 2, 3, 4, 5, 6, 7])
    })

    it('对于BST应该按升序访问', () => {
      const steps = generateInorderSteps(testTree)
      const visitSteps = steps.filter((s: AlgorithmStep) => s.action === 'visit')
      const visitedOrder = visitSteps.map((s: AlgorithmStep) => s.variables.current)

      const sorted = [...visitedOrder].sort((a, b) => a - b)
      expect(visitedOrder).toEqual(sorted)
    })
  })

  describe('后序遍历', () => {
    it('应该生成正确的步骤序列', () => {
      const steps = generatePostorderSteps(testTree)

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[0].action).toBe('enter')
    })

    it('遍历顺序应该是 左-右-根', () => {
      const steps = generatePostorderSteps(testTree)
      const visitSteps = steps.filter((s: AlgorithmStep) => s.action === 'visit')
      const visitedOrder = visitSteps.map((s: AlgorithmStep) => s.variables.current)

      expect(visitedOrder).toEqual([1, 3, 2, 5, 7, 6, 4])
    })

    it('根节点应该是最后访问', () => {
      const steps = generatePostorderSteps(testTree)
      const visitSteps = steps.filter((s: AlgorithmStep) => s.action === 'visit')
      const lastVisited = visitSteps[visitSteps.length - 1].variables.current

      expect(lastVisited).toBe(4)
    })
  })

  describe('层序遍历', () => {
    it('应该生成正确的步骤序列', () => {
      const steps = generateLevelorderSteps(testTree)

      expect(steps.length).toBeGreaterThan(0)
      expect(steps[0].action).toBe('enter')
    })

    it('遍历顺序应该是逐层从左到右', () => {
      const steps = generateLevelorderSteps(testTree)
      const visitSteps = steps.filter((s: AlgorithmStep) => s.action === 'visit')
      const visitedOrder = visitSteps.map((s: AlgorithmStep) => s.variables.current)

      expect(visitedOrder).toEqual([4, 2, 6, 1, 3, 5, 7])
    })

    it('应该使用队列进行遍历', () => {
      const steps = generateLevelorderSteps(testTree)
      const pushSteps = steps.filter((s: AlgorithmStep) => s.action === 'push')
      const popSteps = steps.filter((s: AlgorithmStep) => s.action === 'pop')

      expect(pushSteps.length).toBeGreaterThan(0)
      expect(popSteps.length).toBeGreaterThan(0)
    })
  })

  describe('边界情况', () => {
    it('空树应该返回完成步骤', () => {
      const nullTree = null

      expect(() => generatePreorderSteps(nullTree)).not.toThrow()
    })

    it('单节点树应该正确遍历', () => {
      const singleNode = { value: 1, left: null, right: null }

      const preorderSteps = generatePreorderSteps(singleNode)
      const inorderSteps = generateInorderSteps(singleNode)
      const postorderSteps = generatePostorderSteps(singleNode)
      const levelOrderSteps = generateLevelorderSteps(singleNode)

      const getVisitedOrder = (steps: AlgorithmStep[]) => {
        return steps
          .filter((s: AlgorithmStep) => s.action === 'visit')
          .map((s: AlgorithmStep) => s.variables.current)
      }

      expect(getVisitedOrder(preorderSteps)).toEqual([1])
      expect(getVisitedOrder(inorderSteps)).toEqual([1])
      expect(getVisitedOrder(postorderSteps)).toEqual([1])
      expect(getVisitedOrder(levelOrderSteps)).toEqual([1])
    })

    it('左斜树应该正确遍历', () => {
      const leftSkewedTree = {
        value: 3,
        left: {
          value: 2,
          left: { value: 1, left: null, right: null },
          right: null,
        },
        right: null,
      }

      const preorderSteps = generatePreorderSteps(leftSkewedTree)
      const visitSteps = preorderSteps.filter((s: AlgorithmStep) => s.action === 'visit')
      const visitedOrder = visitSteps.map((s: AlgorithmStep) => s.variables.current)

      expect(visitedOrder).toEqual([3, 2, 1])
    })

    it('右斜树应该正确遍历', () => {
      const rightSkewedTree = {
        value: 1,
        left: null,
        right: {
          value: 2,
          left: null,
          right: { value: 3, left: null, right: null },
        },
      }

      const preorderSteps = generatePreorderSteps(rightSkewedTree)
      const visitSteps = preorderSteps.filter((s: AlgorithmStep) => s.action === 'visit')
      const visitedOrder = visitSteps.map((s: AlgorithmStep) => s.variables.current)

      expect(visitedOrder).toEqual([1, 2, 3])
    })
  })

  describe('所有遍历算法对比', () => {
    const algorithms = [
      { name: '前序遍历', fn: generatePreorderSteps, expected: [4, 2, 1, 3, 6, 5, 7] },
      { name: '中序遍历', fn: generateInorderSteps, expected: [1, 2, 3, 4, 5, 6, 7] },
      { name: '后序遍历', fn: generatePostorderSteps, expected: [1, 3, 2, 5, 7, 6, 4] },
      { name: '层序遍历', fn: generateLevelorderSteps, expected: [4, 2, 6, 1, 3, 5, 7] },
    ]

    algorithms.forEach(({ name, fn, expected }) => {
      it(`${name}应该访问所有节点`, () => {
        const steps = fn(testTree)
        const visitSteps = steps.filter((s: AlgorithmStep) => s.action === 'visit')

        expect(visitSteps.length).toBe(7)
      })

      it(`${name}遍历顺序应该正确`, () => {
        const steps = fn(testTree)
        const visitSteps = steps.filter((s: AlgorithmStep) => s.action === 'visit')
        const visitedOrder = visitSteps.map((s: AlgorithmStep) => s.variables.current)

        expect(visitedOrder).toEqual(expected)
      })
    })
  })
})
