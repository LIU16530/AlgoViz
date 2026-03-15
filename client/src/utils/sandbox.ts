import type { AlgorithmStep } from '@/types/algorithm'

export interface SandboxResult {
  success: boolean
  result?: unknown
  error?: string
  steps?: AlgorithmStep[]
  console?: string[]
}

interface SortResult {
  array: number[]
  steps: AlgorithmStep[]
}

interface TreeResult {
  traversal: (number | string)[]
  steps: AlgorithmStep[]
}

export class CodeSandbox {
  private worker: Worker | null = null
  private timeout: number = 5000
  private consoleOutput: string[] = []

  constructor(timeout: number = 5000) {
    this.timeout = timeout
  }

  async executeSortCode(code: string, array: number[]): Promise<SandboxResult> {
    this.consoleOutput = []

    try {
      const wrappedCode = this.wrapSortCode(code, array)
      const result = await this.runInSandbox(wrappedCode)

      return {
        success: true,
        result: result.array,
        steps: result.steps,
        console: this.consoleOutput,
      }
    } catch (error: unknown) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }
  }

  async executeTreeCode(code: string, nodes: (number | string | null)[]): Promise<SandboxResult> {
    this.consoleOutput = []

    try {
      const wrappedCode = this.wrapTreeCode(code, nodes)
      const result = await this.runInSandbox(wrappedCode)

      return {
        success: true,
        result: result.traversal,
        steps: result.steps,
        console: this.consoleOutput,
      }
    } catch (error: unknown) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      }
    }
  }

  private wrapSortCode(code: string, array: number[]): string {
    return `
      (function() {
        const steps = [];
        let stepId = 0;
        const arr = ${JSON.stringify(array)};
        const n = arr.length;
        const sortedSet = new Set();

        function recordStep(lineNumber, codeFragment, action, message, variables = {}) {
          steps.push({
            stepId: stepId++,
            lineNumber,
            codeFragment,
            variables: { ...variables, array: [...arr] },
            action,
            message,
            comparing: variables.comparing || [],
            swapping: variables.swapping || [],
            sorted: Array.from(sortedSet)
          });
        }

        function swap(i, j) {
          steps.push({
            stepId: stepId++,
            lineNumber: 0,
            codeFragment: 'swap',
            variables: { array: [...arr] },
            action: 'swap',
            message: '交换 ' + arr[i] + ' 和 ' + arr[j],
            comparing: [],
            swapping: [i, j],
            sorted: Array.from(sortedSet)
          });
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }

        function compare(i, j) {
          steps.push({
            stepId: stepId++,
            lineNumber: 0,
            codeFragment: 'compare',
            variables: { array: [...arr] },
            action: 'compare',
            message: '比较 ' + arr[i] + ' 和 ' + arr[j],
            comparing: [i, j],
            swapping: [],
            sorted: Array.from(sortedSet)
          });
          return arr[i] > arr[j];
        }

        function markSorted(index) {
          sortedSet.add(index);
          steps.push({
            stepId: stepId++,
            lineNumber: 0,
            codeFragment: 'sorted',
            variables: { array: [...arr] },
            action: 'sorted',
            message: arr[index] + ' 已排序',
            comparing: [],
            swapping: [],
            sorted: Array.from(sortedSet)
          });
        }

        // 初始步骤
        steps.push({
          stepId: stepId++,
          lineNumber: 0,
          codeFragment: 'init',
          variables: { array: [...arr] },
          action: 'enter',
          message: '开始排序',
          comparing: [],
          swapping: [],
          sorted: []
        });

        ${code}

        let result;
        try {
          if (typeof sort === 'function') {
            result = sort(arr);
          } else if (typeof bubbleSort === 'function') {
            result = bubbleSort(arr);
          } else if (typeof selectionSort === 'function') {
            result = selectionSort(arr);
          } else if (typeof insertionSort === 'function') {
            result = insertionSort(arr);
          } else if (typeof quickSort === 'function') {
            result = quickSort(arr);
          } else if (typeof mergeSort === 'function') {
            result = mergeSort(arr);
          } else {
            result = arr;
          }
        } catch(e) {
          // 如果用户代码出错，返回当前状态
        }

        // 确保所有元素标记为已排序
        for(let i = 0; i < arr.length; i++) {
          sortedSet.add(i);
        }

        steps.push({
          stepId: stepId++,
          lineNumber: 0,
          codeFragment: 'complete',
          variables: { array: [...arr] },
          action: 'complete',
          message: '排序完成',
          comparing: [],
          swapping: [],
          sorted: Array.from(sortedSet)
        });

        return { array: result || arr, steps };
      })()
    `
  }

  private wrapTreeCode(code: string, nodes: (number | string | null)[]): string {
    return `
      (function() {
        const steps = [];
        let stepId = 0;
        const traversal = [];

        function recordStep(lineNumber, codeFragment, action, message, variables = {}) {
          steps.push({
            stepId: stepId++,
            lineNumber,
            codeFragment,
            variables: { ...variables, visited: [...traversal] },
            action,
            message
          });
        }

        function visit(value) {
          traversal.push(value);
          steps.push({
            stepId: stepId++,
            lineNumber: 0,
            codeFragment: 'visit',
            variables: { visited: [...traversal] },
            action: 'visit',
            message: '访问节点 ' + value
          });
        }

        function buildTree(nodes) {
          if (!nodes || nodes.length === 0) return null;

          const root = nodes[0] !== null ? { val: nodes[0], left: null, right: null } : null;
          if (!root) return null;

          const queue = [root];
          let i = 1;

          while (queue.length > 0 && i < nodes.length) {
            const node = queue.shift();

            if (i < nodes.length && nodes[i] !== null) {
              node.left = { val: nodes[i], left: null, right: null };
              queue.push(node.left);
            }
            i++;

            if (i < nodes.length && nodes[i] !== null) {
              node.right = { val: nodes[i], left: null, right: null };
              queue.push(node.right);
            }
            i++;
          }

          return root;
        }

        const root = buildTree(${JSON.stringify(nodes)});

        // 初始步骤
        steps.push({
          stepId: stepId++,
          lineNumber: 0,
          codeFragment: 'init',
          variables: { visited: [] },
          action: 'enter',
          message: '开始遍历'
        });

        ${code}

        let result;
        try {
          if (typeof traverse === 'function') {
            result = traverse(root);
          } else if (typeof preorder === 'function') {
            preorder(root);
            result = traversal;
          } else if (typeof inorder === 'function') {
            inorder(root);
            result = traversal;
          } else if (typeof postorder === 'function') {
            postorder(root);
            result = traversal;
          } else if (typeof levelorder === 'function') {
            result = levelorder(root);
          } else {
            result = traversal;
          }
        } catch(e) {
          // 如果用户代码出错，返回当前状态
        }

        // 完成步骤
        steps.push({
          stepId: stepId++,
          lineNumber: 0,
          codeFragment: 'complete',
          variables: { visited: [...traversal] },
          action: 'complete',
          message: '遍历完成'
        });

        return { traversal: result || traversal, steps };
      })()
    `
  }

  private async runInSandbox(code: string): Promise<SortResult & TreeResult> {
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error('代码执行超时'))
      }, this.timeout)

      try {
        const result = eval(code) as SortResult & TreeResult
        clearTimeout(timeoutId)
        resolve(result)
      } catch (error: unknown) {
        clearTimeout(timeoutId)
        reject(error)
      }
    })
  }

  destroy() {
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
    }
  }
}

export function createInstrumentedSortCode(
  originalCode: string,
  _array: number[]
): { code: string; getSteps: () => AlgorithmStep[] } {
  const steps: AlgorithmStep[] = []

  return {
    code: originalCode,
    getSteps: () => steps,
  }
}

export const sandbox = new CodeSandbox()
