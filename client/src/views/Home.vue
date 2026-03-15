<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

function goToSort() {
  router.push({ name: 'SortVisualization' })
}

function goToTree() {
  router.push({ name: 'TreeVisualization' })
}

function goToEditor() {
  router.push({ name: 'CodeEditor' })
}
</script>

<template>
  <div class="min-h-screen">
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-primary-600">代码折纸</h1>
        <div class="flex items-center space-x-4">
          <span v-if="userStore.user" class="text-gray-600">
            欢迎，{{ userStore.user.username }}
            <span class="ml-2 text-sm text-gray-400">
              ({{ userStore.user.role === 1 ? '学生' : '教师' }})
            </span>
          </span>
          <router-link
            v-if="userStore.isTeacher"
            to="/teacher/cases"
            class="text-primary-600 hover:text-primary-700"
          >
            教师端
          </router-link>
          <button
            v-if="userStore.isLoggedIn"
            class="text-gray-600 hover:text-gray-800"
            @click="userStore.logoutAction()"
          >
            退出
          </button>
          <router-link
            v-else
            to="/login"
            class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
          >
            登录
          </router-link>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="text-center mb-12">
        <h2 class="text-4xl font-bold text-gray-900 mb-4">算法可视化练习平台</h2>
        <p class="text-xl text-gray-600 max-w-2xl mx-auto">
          面向计算机专业师生的轻量化、高交互性算法可视化学习与教学辅助平台
        </p>
      </div>

      <div class="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        <div
          class="bg-white rounded-2xl shadow-lg p-8 cursor-pointer hover:shadow-xl transition-shadow"
          @click="goToSort"
        >
          <div class="text-primary-600 mb-4">
            <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
              />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">排序算法可视化</h3>
          <p class="text-gray-600">支持冒泡、选择、插入、快速、归并排序的可视化演示与交互练习</p>
        </div>

        <div
          class="bg-white rounded-2xl shadow-lg p-8 cursor-pointer hover:shadow-xl transition-shadow"
          @click="goToTree"
        >
          <div class="text-primary-600 mb-4">
            <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
              />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">二叉树遍历可视化</h3>
          <p class="text-gray-600">支持前序、中序、后序、层序遍历的可视化演示与交互练习</p>
        </div>

        <div
          class="bg-white rounded-2xl shadow-lg p-8 cursor-pointer hover:shadow-xl transition-shadow"
          @click="goToEditor"
        >
          <div class="text-primary-600 mb-4">
            <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
              />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">代码编辑器</h3>
          <p class="text-gray-600">在线编写、运行、调试算法代码，实时查看可视化效果</p>
        </div>
      </div>

      <div class="mt-16 text-center">
        <h3 class="text-2xl font-semibold text-gray-900 mb-8">核心特性</h3>
        <div class="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
          <div class="bg-white rounded-xl p-6 shadow">
            <div class="text-primary-600 text-3xl font-bold mb-2">可视化</div>
            <p class="text-gray-600 text-sm">算法执行过程实时可视化</p>
          </div>
          <div class="bg-white rounded-xl p-6 shadow">
            <div class="text-primary-600 text-3xl font-bold mb-2">交互式</div>
            <p class="text-gray-600 text-sm">单步执行、断点调试</p>
          </div>
          <div class="bg-white rounded-xl p-6 shadow">
            <div class="text-primary-600 text-3xl font-bold mb-2">代码练习</div>
            <p class="text-gray-600 text-sm">在线编辑、实时运行</p>
          </div>
          <div class="bg-white rounded-xl p-6 shadow">
            <div class="text-primary-600 text-3xl font-bold mb-2">教学辅助</div>
            <p class="text-gray-600 text-sm">案例分享、访问统计</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
