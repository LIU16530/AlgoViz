<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as monaco from 'monaco-editor'

interface Props {
  modelValue: string
  language?: string
  theme?: string
  readOnly?: boolean
  minimap?: boolean
  lineNumbers?: 'on' | 'off' | 'relative'
  highlightLine?: number | null
  breakpoints?: number[]
}

const props = withDefaults(defineProps<Props>(), {
  language: 'javascript',
  theme: 'vs-dark',
  readOnly: false,
  minimap: false,
  lineNumbers: 'on',
  highlightLine: null,
  breakpoints: () => [],
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'breakpointToggle', line: number): void
}>()

const containerRef = ref<HTMLDivElement | null>(null)
let editor: monaco.editor.IStandaloneCodeEditor | null = null
let decorations: string[] = []

onMounted(async () => {
  if (!containerRef.value) return

  editor = monaco.editor.create(containerRef.value, {
    value: props.modelValue,
    language: props.language,
    theme: props.theme,
    readOnly: props.readOnly,
    minimap: { enabled: props.minimap },
    lineNumbers: props.lineNumbers,
    fontSize: 14,
    fontFamily: "'Fira Code', 'Consolas', monospace",
    fontLigatures: true,
    automaticLayout: true,
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    tabSize: 2,
    renderLineHighlight: 'all',
    cursorBlinking: 'smooth',
    cursorSmoothCaretAnimation: 'on',
    smoothScrolling: true,
    padding: { top: 16, bottom: 16 },
    folding: true,
    foldingStrategy: 'indentation',
    showFoldingControls: 'mouseover',
    bracketPairColorization: { enabled: true },
    guides: {
      bracketPairs: true,
      indentation: true,
    },
  })

  editor.onDidChangeModelContent(() => {
    const value = editor?.getValue() || ''
    emit('update:modelValue', value)
  })

  editor.onMouseDown((e) => {
    if (e.target.type === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN) {
      const line = e.target.position?.lineNumber
      if (line) {
        emit('breakpointToggle', line)
      }
    }
  })

  updateHighlight()
})

onUnmounted(() => {
  if (editor) {
    editor.dispose()
    editor = null
  }
})

watch(
  () => props.modelValue,
  (newValue) => {
    if (editor && editor.getValue() !== newValue) {
      editor.setValue(newValue)
    }
  }
)

watch(
  () => props.highlightLine,
  () => {
    nextTick(updateHighlight)
  }
)

watch(
  () => props.breakpoints,
  () => {
    nextTick(updateBreakpoints)
  },
  { deep: true }
)

function updateHighlight() {
  if (!editor) return

  if (props.highlightLine !== null && props.highlightLine > 0) {
    decorations = editor.deltaDecorations(decorations, [
      {
        range: new monaco.Range(props.highlightLine, 1, props.highlightLine, 1),
        options: {
          isWholeLine: true,
          className: 'highlighted-line',
          glyphMarginClassName: 'highlighted-line-glyph',
        },
      },
    ])
  } else {
    decorations = editor.deltaDecorations(decorations, [])
  }
}

function updateBreakpoints() {
  if (!editor) return

  editor.updateOptions({
    glyphMargin: props.breakpoints.length > 0,
  })

  const breakpointDecorations = props.breakpoints.map((line) => ({
    range: new monaco.Range(line, 1, line, 1),
    options: {
      isWholeLine: false,
      glyphMarginClassName: 'breakpoint-glyph',
    },
  }))

  editor.deltaDecorations([], breakpointDecorations)
}

function getEditor(): monaco.editor.IStandaloneCodeEditor | null {
  return editor
}

function focus() {
  editor?.focus()
}

function setValue(value: string) {
  editor?.setValue(value)
}

function getValue(): string {
  return editor?.getValue() || ''
}

defineExpose({
  getEditor,
  focus,
  setValue,
  getValue,
})
</script>

<template>
  <div ref="containerRef" class="monaco-editor-container"></div>
</template>

<style>
.monaco-editor-container {
  width: 100%;
  height: 100%;
  min-height: 200px;
}

.highlighted-line {
  background-color: rgba(255, 235, 59, 0.2) !important;
}

.highlighted-line-glyph {
  background-color: #f59e0b;
  border-radius: 50%;
  width: 10px !important;
  height: 10px !important;
  margin-left: 5px;
  margin-top: 5px;
}

.breakpoint-glyph {
  background-color: #ef4444;
  border-radius: 50%;
  width: 10px !important;
  height: 10px !important;
  margin-left: 5px;
  margin-top: 5px;
}
</style>
