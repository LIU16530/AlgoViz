import type { AlgorithmStep } from '@/types/algorithm'

export function generateBubbleSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const array = [...arr]
  const n = array.length
  const sorted: number[] = []
  let stepId = 0

  steps.push({
    stepId: stepId++,
    lineNumber: 1,
    codeFragment: 'function bubbleSort(arr)',
    variables: { array: [...array], n },
    action: 'enter',
    message: '开始冒泡排序',
    sorted: [],
  })

  for (let i = 0; i < n - 1; i++) {
    steps.push({
      stepId: stepId++,
      lineNumber: 2,
      codeFragment: `for (let i = 0; i < n - 1; i++)`,
      variables: { i, array: [...array], n },
      action: 'enter',
      message: `外层循环第 ${i + 1} 轮`,
      highlight: [i],
      sorted: [...sorted],
    })

    for (let j = 0; j < n - i - 1; j++) {
      steps.push({
        stepId: stepId++,
        lineNumber: 3,
        codeFragment: `for (let j = 0; j < n - i - 1; j++)`,
        variables: { i, j, array: [...array] },
        action: 'enter',
        message: `内层循环，j = ${j}`,
        comparing: [j, j + 1],
        sorted: [...sorted],
      })

      steps.push({
        stepId: stepId++,
        lineNumber: 4,
        codeFragment: `if (arr[j] > arr[j + 1])`,
        variables: { i, j, array: [...array], comparing: `${array[j]} > ${array[j + 1]}` },
        action: 'compare',
        message: `比较 ${array[j]} 和 ${array[j + 1]}`,
        comparing: [j, j + 1],
        sorted: [...sorted],
      })

      if (array[j] > array[j + 1]) {
        steps.push({
          stepId: stepId++,
          lineNumber: 5,
          codeFragment: `[arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]`,
          variables: { i, j, array: [...array], before: [array[j], array[j + 1]] },
          action: 'swap',
          message: `交换 ${array[j]} 和 ${array[j + 1]}`,
          swapping: [j, j + 1],
          sorted: [...sorted],
        })
        ;[array[j], array[j + 1]] = [array[j + 1], array[j]]

        steps.push({
          stepId: stepId++,
          lineNumber: 5,
          codeFragment: `[arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]`,
          variables: { i, j, array: [...array], after: [array[j], array[j + 1]] },
          action: 'swap',
          message: `交换完成`,
          highlight: [j, j + 1],
          sorted: [...sorted],
        })
      }
    }

    sorted.unshift(n - 1 - i)
    steps.push({
      stepId: stepId++,
      lineNumber: 2,
      codeFragment: `for (let i = 0; i < n - 1; i++)`,
      variables: { i, array: [...array], sorted: [...sorted] },
      action: 'sorted',
      message: `第 ${i + 1} 轮结束，${array[n - 1 - i]} 已排序`,
      sorted: [...sorted],
    })
  }

  sorted.unshift(0)
  steps.push({
    stepId: stepId++,
    lineNumber: 7,
    codeFragment: 'return arr',
    variables: { array: [...array] },
    action: 'complete',
    message: '排序完成',
    sorted: Array.from({ length: n }, (_, i) => i),
  })

  return steps
}

export function generateSelectionSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const array = [...arr]
  const n = array.length
  const sorted: number[] = []
  let stepId = 0

  steps.push({
    stepId: stepId++,
    lineNumber: 1,
    codeFragment: 'function selectionSort(arr)',
    variables: { array: [...array], n },
    action: 'enter',
    message: '开始选择排序',
    sorted: [],
  })

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i

    steps.push({
      stepId: stepId++,
      lineNumber: 2,
      codeFragment: `for (let i = 0; i < n - 1; i++)`,
      variables: { i, minIdx, array: [...array] },
      action: 'enter',
      message: `第 ${i + 1} 轮，假设最小值为索引 ${i}`,
      highlight: [i],
      sorted: [...sorted],
    })

    steps.push({
      stepId: stepId++,
      lineNumber: 3,
      codeFragment: `let minIdx = ${i}`,
      variables: { i, minIdx, array: [...array] },
      action: 'assign',
      message: `设置最小值索引为 ${i}`,
      highlight: [minIdx],
      sorted: [...sorted],
    })

    for (let j = i + 1; j < n; j++) {
      steps.push({
        stepId: stepId++,
        lineNumber: 4,
        codeFragment: `for (let j = i + 1; j < n; j++)`,
        variables: { i, j, minIdx, array: [...array] },
        action: 'enter',
        message: `检查索引 ${j}`,
        comparing: [minIdx, j],
        sorted: [...sorted],
      })

      steps.push({
        stepId: stepId++,
        lineNumber: 5,
        codeFragment: `if (arr[j] < arr[minIdx])`,
        variables: { i, j, minIdx, array: [...array], comparing: `${array[j]} < ${array[minIdx]}` },
        action: 'compare',
        message: `比较 ${array[j]} 和 ${array[minIdx]}`,
        comparing: [minIdx, j],
        sorted: [...sorted],
      })

      if (array[j] < array[minIdx]) {
        minIdx = j
        steps.push({
          stepId: stepId++,
          lineNumber: 6,
          codeFragment: `minIdx = ${j}`,
          variables: { i, j, minIdx, array: [...array] },
          action: 'assign',
          message: `更新最小值索引为 ${minIdx}`,
          highlight: [minIdx],
          sorted: [...sorted],
        })
      }
    }

    if (minIdx !== i) {
      steps.push({
        stepId: stepId++,
        lineNumber: 8,
        codeFragment: `[arr[i], arr[minIdx]] = [arr[minIdx], arr[i]]`,
        variables: { i, minIdx, array: [...array], before: [array[i], array[minIdx]] },
        action: 'swap',
        message: `交换 ${array[i]} 和 ${array[minIdx]}`,
        swapping: [i, minIdx],
        sorted: [...sorted],
      })
      ;[array[i], array[minIdx]] = [array[minIdx], array[i]]

      steps.push({
        stepId: stepId++,
        lineNumber: 8,
        codeFragment: `[arr[i], arr[minIdx]] = [arr[minIdx], arr[i]]`,
        variables: { i, minIdx, array: [...array], after: [array[i], array[minIdx]] },
        action: 'swap',
        message: `交换完成`,
        highlight: [i, minIdx],
        sorted: [...sorted],
      })
    }

    sorted.push(i)
    steps.push({
      stepId: stepId++,
      lineNumber: 2,
      codeFragment: `for (let i = 0; i < n - 1; i++)`,
      variables: { i, array: [...array], sorted: [...sorted] },
      action: 'sorted',
      message: `第 ${i + 1} 轮结束，${array[i]} 已排序`,
      sorted: [...sorted],
    })
  }

  sorted.push(n - 1)
  steps.push({
    stepId: stepId++,
    lineNumber: 10,
    codeFragment: 'return arr',
    variables: { array: [...array] },
    action: 'complete',
    message: '排序完成',
    sorted: Array.from({ length: n }, (_, i) => i),
  })

  return steps
}

export function generateInsertionSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const array = [...arr]
  const n = array.length
  const sorted: number[] = [0]
  let stepId = 0

  steps.push({
    stepId: stepId++,
    lineNumber: 1,
    codeFragment: 'function insertionSort(arr)',
    variables: { array: [...array], n },
    action: 'enter',
    message: '开始插入排序',
    sorted: [0],
  })

  for (let i = 1; i < n; i++) {
    const key = array[i]
    let j = i - 1

    steps.push({
      stepId: stepId++,
      lineNumber: 2,
      codeFragment: `for (let i = 1; i < n; i++)`,
      variables: { i, key, array: [...array] },
      action: 'enter',
      message: `取出元素 ${key}`,
      highlight: [i],
      sorted: [...sorted],
    })

    steps.push({
      stepId: stepId++,
      lineNumber: 3,
      codeFragment: `const key = ${key}`,
      variables: { i, key, array: [...array] },
      action: 'assign',
      message: `保存当前元素 ${key}`,
      highlight: [i],
      sorted: [...sorted],
    })

    while (j >= 0 && array[j] > key) {
      steps.push({
        stepId: stepId++,
        lineNumber: 5,
        codeFragment: `while (j >= 0 && arr[j] > key)`,
        variables: { i, j, key, array: [...array], comparing: `${array[j]} > ${key}` },
        action: 'compare',
        message: `比较 ${array[j]} 和 ${key}`,
        comparing: [j, j + 1],
        sorted: [...sorted],
      })

      steps.push({
        stepId: stepId++,
        lineNumber: 6,
        codeFragment: `arr[j + 1] = arr[j]`,
        variables: { i, j, key, array: [...array] },
        action: 'assign',
        message: `将 ${array[j]} 向后移动`,
        swapping: [j, j + 1],
        sorted: [...sorted],
      })

      array[j + 1] = array[j]
      j--

      steps.push({
        stepId: stepId++,
        lineNumber: 7,
        codeFragment: `j--`,
        variables: { i, j, key, array: [...array] },
        action: 'assign',
        message: `j 减 1，继续比较`,
        highlight: [j + 1],
        sorted: [...sorted],
      })
    }

    steps.push({
      stepId: stepId++,
      lineNumber: 9,
      codeFragment: `arr[j + 1] = key`,
      variables: { i, j, key, array: [...array] },
      action: 'assign',
      message: `将 ${key} 插入到位置 ${j + 1}`,
      highlight: [j + 1],
      sorted: [...sorted],
    })

    array[j + 1] = key
    sorted.push(i)
    sorted.sort((a, b) => a - b)

    steps.push({
      stepId: stepId++,
      lineNumber: 2,
      codeFragment: `for (let i = 1; i < n; i++)`,
      variables: { i, array: [...array], sorted: [...sorted] },
      action: 'sorted',
      message: `插入完成`,
      sorted: [...sorted],
    })
  }

  steps.push({
    stepId: stepId++,
    lineNumber: 11,
    codeFragment: 'return arr',
    variables: { array: [...array] },
    action: 'complete',
    message: '排序完成',
    sorted: Array.from({ length: n }, (_, i) => i),
  })

  return steps
}

export function generateQuickSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const array = [...arr]
  const n = array.length
  const sorted: Set<number> = new Set()
  let stepId = 0

  function partition(left: number, right: number): number {
    const pivot = array[right]

    steps.push({
      stepId: stepId++,
      lineNumber: 9,
      codeFragment: `const pivot = arr[${right}]`,
      variables: { left, right, pivot, array: [...array] },
      action: 'assign',
      message: `选择基准元素 ${pivot}`,
      highlight: [right],
      sorted: Array.from(sorted),
    })

    let i = left - 1

    for (let j = left; j < right; j++) {
      steps.push({
        stepId: stepId++,
        lineNumber: 12,
        codeFragment: `if (arr[j] < pivot)`,
        variables: {
          left,
          right,
          i,
          j,
          pivot,
          array: [...array],
          comparing: `${array[j]} < ${pivot}`,
        },
        action: 'compare',
        message: `比较 ${array[j]} 和基准 ${pivot}`,
        comparing: [j, right],
        sorted: Array.from(sorted),
      })

      if (array[j] < pivot) {
        i++
        if (i !== j) {
          steps.push({
            stepId: stepId++,
            lineNumber: 14,
            codeFragment: `[arr[i], arr[j]] = [arr[j], arr[i]]`,
            variables: { left, right, i, j, array: [...array] },
            action: 'swap',
            message: `交换 ${array[i]} 和 ${array[j]}`,
            swapping: [i, j],
            sorted: Array.from(sorted),
          })
          ;[array[i], array[j]] = [array[j], array[i]]
        }
      }
    }

    if (i + 1 !== right) {
      steps.push({
        stepId: stepId++,
        lineNumber: 17,
        codeFragment: `[arr[i + 1], arr[right]] = [arr[right], arr[i + 1]]`,
        variables: { left, right, i, array: [...array] },
        action: 'swap',
        message: `将基准 ${pivot} 放到正确位置`,
        swapping: [i + 1, right],
        sorted: Array.from(sorted),
      })
      ;[array[i + 1], array[right]] = [array[right], array[i + 1]]
    }

    sorted.add(i + 1)
    steps.push({
      stepId: stepId++,
      lineNumber: 18,
      codeFragment: `return ${i + 1}`,
      variables: { left, right, pivotIndex: i + 1, array: [...array] },
      action: 'sorted',
      message: `基准 ${array[i + 1]} 已就位`,
      sorted: Array.from(sorted),
    })

    return i + 1
  }

  function quickSort(left: number, right: number) {
    if (left < right) {
      steps.push({
        stepId: stepId++,
        lineNumber: 2,
        codeFragment: `if (left < right)`,
        variables: { left, right, array: [...array] },
        action: 'enter',
        message: `排序区间 [${left}, ${right}]`,
        sorted: Array.from(sorted),
      })

      const pivotIndex = partition(left, right)

      quickSort(left, pivotIndex - 1)
      quickSort(pivotIndex + 1, right)
    } else if (left === right) {
      sorted.add(left)
      steps.push({
        stepId: stepId++,
        lineNumber: 2,
        codeFragment: `if (left < right)`,
        variables: { left, right, array: [...array] },
        action: 'sorted',
        message: `元素 ${array[left]} 已就位`,
        sorted: Array.from(sorted),
      })
    }
  }

  steps.push({
    stepId: stepId++,
    lineNumber: 1,
    codeFragment: 'function quickSort(arr, left, right)',
    variables: { array: [...array], n },
    action: 'enter',
    message: '开始快速排序',
  })

  quickSort(0, n - 1)

  steps.push({
    stepId: stepId++,
    lineNumber: 7,
    codeFragment: 'return arr',
    variables: { array: [...array] },
    action: 'complete',
    message: '排序完成',
    sorted: Array.from({ length: n }, (_, i) => i),
  })

  return steps
}

export function generateMergeSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const array = [...arr]
  const n = array.length
  const sorted: Set<number> = new Set()
  let stepId = 0

  function merge(left: number, mid: number, right: number) {
    const leftArr = array.slice(left, mid + 1)
    const rightArr = array.slice(mid + 1, right + 1)

    steps.push({
      stepId: stepId++,
      lineNumber: 13,
      codeFragment: `merge(${left}, ${mid}, ${right})`,
      variables: { left, mid, right, leftArr, rightArr, array: [...array] },
      action: 'enter',
      message: `合并区间 [${left}, ${mid}] 和 [${mid + 1}, ${right}]`,
      sorted: Array.from(sorted),
    })

    let i = 0,
      j = 0,
      k = left

    while (i < leftArr.length && j < rightArr.length) {
      steps.push({
        stepId: stepId++,
        lineNumber: 15,
        codeFragment: `if (left[i] <= right[j])`,
        variables: {
          i,
          j,
          k,
          leftArr,
          rightArr,
          array: [...array],
          comparing: `${leftArr[i]} <= ${rightArr[j]}`,
        },
        action: 'compare',
        message: `比较 ${leftArr[i]} 和 ${rightArr[j]}`,
        comparing: [left + i, mid + 1 + j],
        sorted: Array.from(sorted),
      })

      if (leftArr[i] <= rightArr[j]) {
        array[k] = leftArr[i]
        i++
      } else {
        array[k] = rightArr[j]
        j++
      }
      k++

      steps.push({
        stepId: stepId++,
        lineNumber: 17,
        codeFragment: `arr[k] = ${array[k - 1]}`,
        variables: { i, j, k, array: [...array] },
        action: 'assign',
        message: `放入 ${array[k - 1]}`,
        highlight: [k - 1],
        sorted: Array.from(sorted),
      })
    }

    while (i < leftArr.length) {
      array[k] = leftArr[i]
      i++
      k++
      steps.push({
        stepId: stepId++,
        lineNumber: 22,
        codeFragment: `arr[k] = ${array[k - 1]}`,
        variables: { i, j, k, array: [...array] },
        action: 'assign',
        message: `放入左侧剩余元素 ${array[k - 1]}`,
        highlight: [k - 1],
        sorted: Array.from(sorted),
      })
    }

    while (j < rightArr.length) {
      array[k] = rightArr[j]
      j++
      k++
      steps.push({
        stepId: stepId++,
        lineNumber: 23,
        codeFragment: `arr[k] = ${array[k - 1]}`,
        variables: { i, j, k, array: [...array] },
        action: 'assign',
        message: `放入右侧剩余元素 ${array[k - 1]}`,
        highlight: [k - 1],
        sorted: Array.from(sorted),
      })
    }

    for (let idx = left; idx <= right; idx++) {
      sorted.add(idx)
    }

    steps.push({
      stepId: stepId++,
      lineNumber: 13,
      codeFragment: `merge(${left}, ${mid}, ${right})`,
      variables: { left, right, array: [...array] },
      action: 'sorted',
      message: `合并完成 [${left}, ${right}]`,
      sorted: Array.from(sorted),
    })
  }

  function mergeSort(left: number, right: number) {
    if (left >= right) return

    const mid = Math.floor((left + right) / 2)

    steps.push({
      stepId: stepId++,
      lineNumber: 2,
      codeFragment: `mergeSort(${left}, ${right})`,
      variables: { left, right, mid, array: [...array] },
      action: 'enter',
      message: `分割区间 [${left}, ${right}]，中点 ${mid}`,
      sorted: Array.from(sorted),
    })

    mergeSort(left, mid)
    mergeSort(mid + 1, right)
    merge(left, mid, right)
  }

  steps.push({
    stepId: stepId++,
    lineNumber: 1,
    codeFragment: 'function mergeSort(arr)',
    variables: { array: [...array], n },
    action: 'enter',
    message: '开始归并排序',
  })

  mergeSort(0, n - 1)

  steps.push({
    stepId: stepId++,
    lineNumber: 10,
    codeFragment: 'return arr',
    variables: { array: [...array] },
    action: 'complete',
    message: '排序完成',
    sorted: Array.from({ length: n }, (_, i) => i),
  })

  return steps
}

export const sortAlgorithms = {
  bubble: {
    name: '冒泡排序',
    code: `function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (compare(j, j + 1)) {
        swap(j, j + 1);
      }
    }
    markSorted(n - 1 - i);
  }
  markSorted(0);
  return arr;
}`,
    generateSteps: generateBubbleSortSteps,
  },
  selection: {
    name: '选择排序',
    code: `function selectionSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (compare(minIdx, j)) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      swap(i, minIdx);
    }
    markSorted(i);
  }
  markSorted(n - 1);
  return arr;
}`,
    generateSteps: generateSelectionSortSteps,
  },
  insertion: {
    name: '插入排序',
    code: `function insertionSort(arr) {
  const n = arr.length;
  markSorted(0);
  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0 && compare(j - 1, j)) {
      swap(j - 1, j);
      j--;
    }
    markSorted(i);
  }
  return arr;
}`,
    generateSteps: generateInsertionSortSteps,
  },
  quick: {
    name: '快速排序',
    code: `function quickSort(arr, left = 0, right = arr.length - 1) {
  if (left >= right) {
    if (left === right) markSorted(left);
    return arr;
  }

  const pivotIndex = partition(arr, left, right);
  markSorted(pivotIndex);
  quickSort(arr, left, pivotIndex - 1);
  quickSort(arr, pivotIndex + 1, right);
  return arr;
}

function partition(arr, left, right) {
  const pivot = arr[right];
  let i = left - 1;
  for (let j = left; j < right; j++) {
    if (!compare(j, right)) {
      i++;
      if (i !== j) swap(i, j);
    }
  }
  swap(i + 1, right);
  return i + 1;
}`,
    generateSteps: generateQuickSortSteps,
  },
  merge: {
    name: '归并排序',
    code: `function mergeSort(arr, left = 0, right = arr.length - 1) {
  if (left >= right) return arr;

  const mid = Math.floor((left + right) / 2);
  mergeSort(arr, left, mid);
  mergeSort(arr, mid + 1, right);
  merge(arr, left, mid, right);

  return arr;
}

function merge(arr, left, mid, right) {
  const leftArr = arr.slice(left, mid + 1);
  const rightArr = arr.slice(mid + 1, right + 1);

  let i = 0, j = 0, k = left;

  while (i < leftArr.length && j < rightArr.length) {
    if (leftArr[i] <= rightArr[j]) {
      arr[k++] = leftArr[i++];
    } else {
      arr[k++] = rightArr[j++];
    }
  }

  while (i < leftArr.length) arr[k++] = leftArr[i++];
  while (j < rightArr.length) arr[k++] = rightArr[j++];
}`,
    generateSteps: generateMergeSortSteps,
  },
}

export type SortAlgorithmKey = keyof typeof sortAlgorithms
