import type { AlgorithmStep, TreeNodeData } from '@/types/algorithm'

export interface TreeNode {
  value: number | string
  left?: TreeNode | null
  right?: TreeNode | null
}

export function createBinaryTree(values: (number | string | null)[]): TreeNode | null {
  if (values.length === 0 || values[0] === null) return null

  const root: TreeNode = { value: values[0] as number | string }
  const queue: (TreeNode | null)[] = [root]
  let i = 1

  while (queue.length > 0 && i < values.length) {
    const node = queue.shift()
    if (node === null || node === undefined) continue

    if (i < values.length) {
      const leftValue = values[i]
      if (leftValue !== null) {
        node.left = { value: leftValue }
        queue.push(node.left)
      } else {
        queue.push(null)
      }
      i++
    }

    if (i < values.length) {
      const rightValue = values[i]
      if (rightValue !== null) {
        node.right = { value: rightValue }
        queue.push(node.right)
      } else {
        queue.push(null)
      }
      i++
    }
  }

  return root
}

export function calculateTreePositions(
  root: TreeNode | null,
  width: number,
  height: number
): TreeNodeData[] {
  if (!root) return []

  const nodes: TreeNodeData[] = []
  const nodeMap = new Map<number | string, TreeNodeData>()
  const levelHeight = height / 5

  function traverse(node: TreeNode | null, x: number, y: number, xOffset: number): void {
    if (!node) return

    const nodeData: TreeNodeData = {
      value: node.value,
      x,
      y,
      visited: false,
      current: false,
    }
    nodes.push(nodeData)
    nodeMap.set(node.value, nodeData)

    if (node.left) {
      traverse(node.left, x - xOffset, y + levelHeight, xOffset / 2)
    }
    if (node.right) {
      traverse(node.right, x + xOffset, y + levelHeight, xOffset / 2)
    }
  }

  traverse(root, width / 2, 50, width / 4)

  function setChildren(node: TreeNode | null): void {
    if (!node) return

    const nodeData = nodeMap.get(node.value)
    if (nodeData) {
      if (node.left) {
        nodeData.left = nodeMap.get(node.left.value)
      }
      if (node.right) {
        nodeData.right = nodeMap.get(node.right.value)
      }
    }

    if (node.left) setChildren(node.left)
    if (node.right) setChildren(node.right)
  }

  setChildren(root)

  return nodes
}

export function generatePreorderSteps(root: TreeNode | null): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const visited: (number | string)[] = []
  const stack: (number | string)[] = []
  let stepId = 0

  function preorder(node: TreeNode | null, depth: number): void {
    if (!node) return

    stack.push(node.value)
    steps.push({
      stepId: stepId++,
      lineNumber: 2,
      codeFragment: 'if (!root) return',
      variables: { node: node.value, stack: [...stack], visited: [...visited], depth },
      action: 'enter',
      message: `进入节点 ${node.value}，压入栈`,
    })

    steps.push({
      stepId: stepId++,
      lineNumber: 3,
      codeFragment: `console.log(root.val)`,
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'visit',
      message: `访问节点 ${node.value}`,
      highlight: [visited.length],
    })
    visited.push(node.value)

    steps.push({
      stepId: stepId++,
      lineNumber: 4,
      codeFragment: 'preorder(root.left)',
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'push',
      message: `递归遍历左子树`,
    })
    preorder(node.left!, depth + 1)

    steps.push({
      stepId: stepId++,
      lineNumber: 5,
      codeFragment: 'preorder(root.right)',
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'push',
      message: `递归遍历右子树`,
    })
    preorder(node.right!, depth + 1)

    stack.pop()
    steps.push({
      stepId: stepId++,
      lineNumber: 5,
      codeFragment: '}',
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'pop',
      message: `返回，弹出节点 ${node.value}`,
    })
  }

  steps.push({
    stepId: stepId++,
    lineNumber: 1,
    codeFragment: 'function preorder(root)',
    variables: { root: root?.value },
    action: 'enter',
    message: '开始前序遍历',
  })

  preorder(root, 0)

  steps.push({
    stepId: stepId++,
    lineNumber: 6,
    codeFragment: '}',
    variables: { visited: [...visited] },
    action: 'complete',
    message: `遍历完成，结果: [${visited.join(', ')}]`,
  })

  return steps
}

export function generateInorderSteps(root: TreeNode | null): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const visited: (number | string)[] = []
  const stack: (number | string)[] = []
  let stepId = 0

  function inorder(node: TreeNode | null, depth: number): void {
    if (!node) return

    stack.push(node.value)
    steps.push({
      stepId: stepId++,
      lineNumber: 2,
      codeFragment: 'if (!root) return',
      variables: { node: node.value, stack: [...stack], visited: [...visited], depth },
      action: 'enter',
      message: `进入节点 ${node.value}，压入栈`,
    })

    steps.push({
      stepId: stepId++,
      lineNumber: 3,
      codeFragment: 'inorder(root.left)',
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'push',
      message: `递归遍历左子树`,
    })
    inorder(node.left!, depth + 1)

    steps.push({
      stepId: stepId++,
      lineNumber: 4,
      codeFragment: `console.log(root.val)`,
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'visit',
      message: `访问节点 ${node.value}`,
      highlight: [visited.length],
    })
    visited.push(node.value)

    steps.push({
      stepId: stepId++,
      lineNumber: 5,
      codeFragment: 'inorder(root.right)',
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'push',
      message: `递归遍历右子树`,
    })
    inorder(node.right!, depth + 1)

    stack.pop()
    steps.push({
      stepId: stepId++,
      lineNumber: 5,
      codeFragment: '}',
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'pop',
      message: `返回，弹出节点 ${node.value}`,
    })
  }

  steps.push({
    stepId: stepId++,
    lineNumber: 1,
    codeFragment: 'function inorder(root)',
    variables: { root: root?.value },
    action: 'enter',
    message: '开始中序遍历',
  })

  inorder(root, 0)

  steps.push({
    stepId: stepId++,
    lineNumber: 6,
    codeFragment: '}',
    variables: { visited: [...visited] },
    action: 'complete',
    message: `遍历完成，结果: [${visited.join(', ')}]`,
  })

  return steps
}

export function generatePostorderSteps(root: TreeNode | null): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const visited: (number | string)[] = []
  const stack: (number | string)[] = []
  let stepId = 0

  function postorder(node: TreeNode | null, depth: number): void {
    if (!node) return

    stack.push(node.value)
    steps.push({
      stepId: stepId++,
      lineNumber: 2,
      codeFragment: 'if (!root) return',
      variables: { node: node.value, stack: [...stack], visited: [...visited], depth },
      action: 'enter',
      message: `进入节点 ${node.value}，压入栈`,
    })

    steps.push({
      stepId: stepId++,
      lineNumber: 3,
      codeFragment: 'postorder(root.left)',
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'push',
      message: `递归遍历左子树`,
    })
    postorder(node.left!, depth + 1)

    steps.push({
      stepId: stepId++,
      lineNumber: 4,
      codeFragment: 'postorder(root.right)',
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'push',
      message: `递归遍历右子树`,
    })
    postorder(node.right!, depth + 1)

    steps.push({
      stepId: stepId++,
      lineNumber: 5,
      codeFragment: `console.log(root.val)`,
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'visit',
      message: `访问节点 ${node.value}`,
      highlight: [visited.length],
    })
    visited.push(node.value)

    stack.pop()
    steps.push({
      stepId: stepId++,
      lineNumber: 5,
      codeFragment: '}',
      variables: { node: node.value, stack: [...stack], visited: [...visited] },
      action: 'pop',
      message: `返回，弹出节点 ${node.value}`,
    })
  }

  steps.push({
    stepId: stepId++,
    lineNumber: 1,
    codeFragment: 'function postorder(root)',
    variables: { root: root?.value },
    action: 'enter',
    message: '开始后序遍历',
  })

  postorder(root, 0)

  steps.push({
    stepId: stepId++,
    lineNumber: 6,
    codeFragment: '}',
    variables: { visited: [...visited] },
    action: 'complete',
    message: `遍历完成，结果: [${visited.join(', ')}]`,
  })

  return steps
}

export function generateLevelorderSteps(root: TreeNode | null): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const visited: (number | string)[] = []
  let stepId = 0

  if (!root) {
    steps.push({
      stepId: stepId++,
      lineNumber: 1,
      codeFragment: 'function levelorder(root)',
      variables: {},
      action: 'enter',
      message: '树为空',
    })
    return steps
  }

  steps.push({
    stepId: stepId++,
    lineNumber: 1,
    codeFragment: 'function levelorder(root)',
    variables: { root: root.value },
    action: 'enter',
    message: '开始层序遍历',
  })

  const queue: TreeNode[] = [root]
  steps.push({
    stepId: stepId++,
    lineNumber: 5,
    codeFragment: `const queue = [root]`,
    variables: { queue: queue.map((n) => n.value) },
    action: 'push',
    message: `初始化队列，加入根节点 ${root.value}`,
  })

  while (queue.length > 0) {
    const node = queue.shift()!

    steps.push({
      stepId: stepId++,
      lineNumber: 8,
      codeFragment: `const node = queue.shift()`,
      variables: { node: node.value, queue: queue.map((n) => n.value), visited: [...visited] },
      action: 'pop',
      message: `取出队首节点 ${node.value}`,
    })

    steps.push({
      stepId: stepId++,
      lineNumber: 9,
      codeFragment: `result.push(node.val)`,
      variables: { node: node.value, queue: queue.map((n) => n.value), visited: [...visited] },
      action: 'visit',
      message: `访问节点 ${node.value}`,
      highlight: [visited.length],
    })
    visited.push(node.value)

    if (node.left) {
      queue.push(node.left)
      steps.push({
        stepId: stepId++,
        lineNumber: 11,
        codeFragment: `if (node.left) queue.push(node.left)`,
        variables: { node: node.value, queue: queue.map((n) => n.value), visited: [...visited] },
        action: 'push',
        message: `左子节点 ${node.left.value} 入队`,
      })
    }

    if (node.right) {
      queue.push(node.right)
      steps.push({
        stepId: stepId++,
        lineNumber: 12,
        codeFragment: `if (node.right) queue.push(node.right)`,
        variables: { node: node.value, queue: queue.map((n) => n.value), visited: [...visited] },
        action: 'push',
        message: `右子节点 ${node.right.value} 入队`,
      })
    }
  }

  steps.push({
    stepId: stepId++,
    lineNumber: 15,
    codeFragment: 'return result',
    variables: { visited: [...visited] },
    action: 'complete',
    message: `遍历完成，结果: [${visited.join(', ')}]`,
  })

  return steps
}

export const treeAlgorithms = {
  preorder: {
    name: '前序遍历',
    code: `function preorder(root) {
  if (!root) return;
  visit(root.val);
  preorder(root.left);
  preorder(root.right);
}`,
    generateSteps: generatePreorderSteps,
  },
  inorder: {
    name: '中序遍历',
    code: `function inorder(root) {
  if (!root) return;
  inorder(root.left);
  visit(root.val);
  inorder(root.right);
}`,
    generateSteps: generateInorderSteps,
  },
  postorder: {
    name: '后序遍历',
    code: `function postorder(root) {
  if (!root) return;
  postorder(root.left);
  postorder(root.right);
  visit(root.val);
}`,
    generateSteps: generatePostorderSteps,
  },
  levelorder: {
    name: '层序遍历',
    code: `function levelorder(root) {
  if (!root) return;

  const queue = [root];

  while (queue.length > 0) {
    const node = queue.shift();
    visit(node.val);

    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
}`,
    generateSteps: generateLevelorderSteps,
  },
}

export type TreeAlgorithmKey = keyof typeof treeAlgorithms
