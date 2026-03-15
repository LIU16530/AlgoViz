import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const sortAlgorithms = [
  {
    algorithm_type: 1,
    algorithm_name: '冒泡排序',
    algorithm_code: 'bubble',
    template_code: `function bubbleSort(arr) {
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
    description: '冒泡排序是一种简单的排序算法。它重复地遍历要排序的数列，一次比较两个元素，如果它们的顺序错误就把它们交换过来。',
    difficulty: 1
  },
  {
    algorithm_type: 1,
    algorithm_name: '选择排序',
    algorithm_code: 'selection',
    template_code: `function selectionSort(arr) {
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
    description: '选择排序是一种简单直观的排序算法。它的工作原理是每次从待排序的数据元素中选出最小（或最大）的一个元素，存放在序列的起始位置。',
    difficulty: 1
  },
  {
    algorithm_type: 1,
    algorithm_name: '插入排序',
    algorithm_code: 'insertion',
    template_code: `function insertionSort(arr) {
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
    description: '插入排序是一种简单直观的排序算法。它的工作原理是通过构建有序序列，对于未排序数据，在已排序序列中从后向前扫描，找到相应位置并插入。',
    difficulty: 1
  },
  {
    algorithm_type: 1,
    algorithm_name: '快速排序',
    algorithm_code: 'quick',
    template_code: `function quickSort(arr, left = 0, right = arr.length - 1) {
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
    description: '快速排序是一种高效的排序算法，采用分治法的思想。它选择一个基准元素，将数组分成两部分，一部分小于基准，一部分大于基准，然后递归地对两部分进行排序。',
    difficulty: 2
  },
  {
    algorithm_type: 1,
    algorithm_name: '归并排序',
    algorithm_code: 'merge',
    template_code: `function mergeSort(arr, left = 0, right = arr.length - 1) {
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
    description: '归并排序是一种稳定的排序算法，采用分治法的思想。它将数组分成两半，分别排序，然后合并两个有序数组。',
    difficulty: 2
  }
]

const treeAlgorithms = [
  {
    algorithm_type: 2,
    algorithm_name: '前序遍历',
    algorithm_code: 'preorder',
    template_code: `function preorder(root) {
  if (!root) return;
  visit(root.val);
  preorder(root.left);
  preorder(root.right);
}`,
    description: '前序遍历是二叉树遍历的一种方式，按照"根节点-左子树-右子树"的顺序访问每个节点。',
    difficulty: 1
  },
  {
    algorithm_type: 2,
    algorithm_name: '中序遍历',
    algorithm_code: 'inorder',
    template_code: `function inorder(root) {
  if (!root) return;
  inorder(root.left);
  visit(root.val);
  inorder(root.right);
}`,
    description: '中序遍历是二叉树遍历的一种方式，按照"左子树-根节点-右子树"的顺序访问每个节点。',
    difficulty: 1
  },
  {
    algorithm_type: 2,
    algorithm_name: '后序遍历',
    algorithm_code: 'postorder',
    template_code: `function postorder(root) {
  if (!root) return;
  postorder(root.left);
  postorder(root.right);
  visit(root.val);
}`,
    description: '后序遍历是二叉树遍历的一种方式，按照"左子树-右子树-根节点"的顺序访问每个节点。',
    difficulty: 1
  },
  {
    algorithm_type: 2,
    algorithm_name: '层序遍历',
    algorithm_code: 'levelorder',
    template_code: `function levelorder(root) {
  if (!root) return;

  const queue = [root];

  while (queue.length > 0) {
    const node = queue.shift();
    visit(node.val);

    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
}`,
    description: '层序遍历是二叉树遍历的一种方式，按照从上到下、从左到右的顺序逐层访问每个节点。',
    difficulty: 1
  }
]

async function main() {
  console.log('开始填充数据库...')

  for (const algo of sortAlgorithms) {
    await prisma.algorithmTemplate.upsert({
      where: { algorithm_code: algo.algorithm_code },
      update: algo,
      create: algo
    })
    console.log(`创建/更新算法模板: ${algo.algorithm_name}`)
  }

  for (const algo of treeAlgorithms) {
    await prisma.algorithmTemplate.upsert({
      where: { algorithm_code: algo.algorithm_code },
      update: algo,
      create: algo
    })
    console.log(`创建/更新算法模板: ${algo.algorithm_name}`)
  }

  console.log('数据库填充完成!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
