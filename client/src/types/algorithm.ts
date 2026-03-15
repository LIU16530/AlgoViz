export type StepAction =
  | 'compare'
  | 'swap'
  | 'assign'
  | 'enter'
  | 'exit'
  | 'visit'
  | 'push'
  | 'pop'
  | 'sorted'
  | 'complete'
  | 'highlight'

export interface AlgorithmStep {
  stepId: number
  lineNumber: number
  codeFragment: string
  variables: Record<string, any>
  action: StepAction
  highlight?: number[]
  message?: string
  comparing?: number[]
  swapping?: number[]
  sorted?: number[]
}

export interface SortState {
  array: number[]
  comparing: number[]
  swapping: number[]
  sorted: number[]
  i?: number
  j?: number
  pivot?: number
  message: string
}

export interface TreeNodeData {
  value: number | string
  x: number
  y: number
  left?: TreeNodeData
  right?: TreeNodeData
  visited?: boolean
  current?: boolean
}

export interface TreeState {
  nodes: TreeNodeData[]
  currentNode: number | string | null
  visitedNodes: (number | string)[]
  stack: (number | string)[]
  message: string
}
