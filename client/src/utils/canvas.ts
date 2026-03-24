export interface BarStyle {
  width: number
  height: number
  gap: number
  defaultColor: string
  comparingColor: string
  swappingColor: string
  sortedColor: string
  textColor: string
}

export interface TreeNodeStyle {
  radius: number
  defaultColor: string
  visitedColor: string
  currentColor: string
  lineColor: string
  textColor: string
}

const defaultBarStyle: BarStyle = {
  width: 40,
  height: 200,
  gap: 8,
  defaultColor: '#3b82f6',
  comparingColor: '#f59e0b',
  swappingColor: '#ef4444',
  sortedColor: '#22c55e',
  textColor: '#ffffff',
}

const defaultTreeNodeStyle: TreeNodeStyle = {
  radius: 24,
  defaultColor: '#3b82f6',
  visitedColor: '#22c55e',
  currentColor: '#f59e0b',
  lineColor: '#64748b',
  textColor: '#ffffff',
}

export class CanvasRenderer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private dpr: number
  private animationFrameId: number | null = null
  private pendingRender: boolean = false
  private lastRenderState: {
    array: number[]
    comparing: number[]
    swapping: number[]
    sorted: number[]
  } | null = null

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })!
    this.dpr = window.devicePixelRatio || 1
    this.setupCanvas()
  }

  private setupCanvas() {
    const rect = this.canvas.getBoundingClientRect()
    this.canvas.width = rect.width * this.dpr
    this.canvas.height = rect.height * this.dpr
    this.ctx.scale(this.dpr, this.dpr)
  }

  clear() {
    const rect = this.canvas.getBoundingClientRect()
    this.ctx.clearRect(0, 0, rect.width, rect.height)
    this.lastRenderState = null
  }

  private requestRender(callback: () => void) {
    if (this.pendingRender) return

    this.pendingRender = true
    this.animationFrameId = requestAnimationFrame(() => {
      this.pendingRender = false
      callback()
    })
  }

  cancelPendingRender() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }
    this.pendingRender = false
  }

  drawBar(
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    value?: number,
    style: Partial<BarStyle> = {}
  ) {
    const s = { ...defaultBarStyle, ...style }

    this.ctx.fillStyle = color
    this.ctx.beginPath()
    this.ctx.roundRect(x, y - height, width, height, [4, 4, 0, 0])
    this.ctx.fill()

    if (value !== undefined) {
      this.ctx.fillStyle = s.textColor
      this.ctx.font = '12px sans-serif'
      this.ctx.textAlign = 'center'
      this.ctx.textBaseline = 'bottom'
      this.ctx.fillText(String(value), x + width / 2, y - height - 4)
    }
  }

  drawBars(
    array: number[],
    comparing: number[] = [],
    swapping: number[] = [],
    sorted: number[] = [],
    style: Partial<BarStyle> = {}
  ) {
    if (
      this.lastRenderState &&
      this.isArrayEqual(this.lastRenderState.array, array) &&
      this.isArrayEqual(this.lastRenderState.comparing, comparing) &&
      this.isArrayEqual(this.lastRenderState.swapping, swapping) &&
      this.isArrayEqual(this.lastRenderState.sorted, sorted)
    ) {
      return
    }

    this.lastRenderState = {
      array: [...array],
      comparing: [...comparing],
      swapping: [...swapping],
      sorted: [...sorted],
    }

    this.requestRender(() => {
      this.renderBars(array, comparing, swapping, sorted, style)
    })
  }

  private renderBars(
    array: number[],
    comparing: number[],
    swapping: number[],
    sorted: number[],
    style: Partial<BarStyle>
  ) {
    const s = { ...defaultBarStyle, ...style }
    this.clear()

    const rect = this.canvas.getBoundingClientRect()
    const totalWidth = array.length * s.width + (array.length - 1) * s.gap
    const startX = (rect.width - totalWidth) / 2
    const baseY = rect.height - 40
    const maxValue = Math.max(...array, 1)

    const comparingSet = new Set(comparing)
    const swappingSet = new Set(swapping)
    const sortedSet = new Set(sorted)

    for (let i = 0; i < array.length; i++) {
      const value = array[i]
      const height = (value / maxValue) * s.height
      const x = startX + i * (s.width + s.gap)

      let color = s.defaultColor
      if (sortedSet.has(i)) {
        color = s.sortedColor
      } else if (swappingSet.has(i)) {
        color = s.swappingColor
      } else if (comparingSet.has(i)) {
        color = s.comparingColor
      }

      this.drawBar(x, baseY, s.width, height, color, value, s)
    }
  }

  private isArrayEqual(a: number[], b: number[]): boolean {
    if (a.length !== b.length) return false
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false
    }
    return true
  }

  drawCircle(
    x: number,
    y: number,
    radius: number,
    color: string,
    value?: number | string,
    style: Partial<TreeNodeStyle> = {}
  ) {
    const s = { ...defaultTreeNodeStyle, ...style }

    this.ctx.beginPath()
    this.ctx.arc(x, y, radius, 0, Math.PI * 2)
    this.ctx.fillStyle = color
    this.ctx.fill()
    this.ctx.strokeStyle = '#ffffff'
    this.ctx.lineWidth = 2
    this.ctx.stroke()

    if (value !== undefined) {
      this.ctx.fillStyle = s.textColor
      this.ctx.font = 'bold 14px sans-serif'
      this.ctx.textAlign = 'center'
      this.ctx.textBaseline = 'middle'
      this.ctx.fillText(String(value), x, y)
    }
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, color: string) {
    this.ctx.beginPath()
    this.ctx.moveTo(x1, y1)
    this.ctx.lineTo(x2, y2)
    this.ctx.strokeStyle = color
    this.ctx.lineWidth = 2
    this.ctx.stroke()
  }

  drawTreeNode(
    x: number,
    y: number,
    value: number | string,
    visited: boolean = false,
    current: boolean = false,
    style: Partial<TreeNodeStyle> = {}
  ) {
    const s = { ...defaultTreeNodeStyle, ...style }

    let color = s.defaultColor
    if (current) {
      color = s.currentColor
    } else if (visited) {
      color = s.visitedColor
    }

    this.drawCircle(x, y, s.radius, color, value, s)
  }

  resize() {
    this.cancelPendingRender()
    this.lastRenderState = null
    this.setupCanvas()
  }

  clearCache() {
    this.lastRenderState = null
  }

  destroy() {
    this.cancelPendingRender()
    this.lastRenderState = null
    this.clear()
  }
}
