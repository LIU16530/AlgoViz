<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const role = ref(1)
const loading = ref(false)
const errorMsg = ref('')

async function handleRegister() {
  if (!username.value || !password.value) {
    errorMsg.value = '请填写用户名和密码'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMsg.value = '两次输入的密码不一致'
    return
  }

  loading.value = true
  errorMsg.value = ''

  try {
    await userStore.registerAction(
      username.value,
      password.value,
      role.value,
      email.value || undefined
    )
    router.push({ name: 'Login' })
  } catch (error: unknown) {
    if (error instanceof Error) {
      errorMsg.value = error.message || '注册失败'
    } else if (typeof error === 'object' && error !== null && 'msg' in error) {
      errorMsg.value = (error as { msg: string }).msg
    } else {
      errorMsg.value = '注册失败'
    }
  } finally {
    loading.value = false
  }
}

function goLogin() {
  router.push({ name: 'Login' })
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">注册</h2>
        <p class="mt-2 text-center text-sm text-gray-600">代码折纸 - 算法可视化练习平台</p>
      </div>

      <form class="mt-8 space-y-6" @submit.prevent="handleRegister">
        <div
          v-if="errorMsg"
          class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm"
        >
          {{ errorMsg }}
        </div>

        <div class="rounded-md shadow-sm space-y-4">
          <div>
            <label for="username" class="block text-sm font-medium text-gray-700 mb-1"
              >用户名</label
            >
            <input
              id="username"
              v-model="username"
              name="username"
              type="text"
              required
              class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="用户名（4-20位字母数字下划线）"
            />
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 mb-1"
              >邮箱（选填）</label
            >
            <input
              id="email"
              v-model="email"
              name="email"
              type="email"
              class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="邮箱地址"
            />
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 mb-1">密码</label>
            <input
              id="password"
              v-model="password"
              name="password"
              type="password"
              required
              class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="密码（8-20位，含大小写字母和数字）"
            />
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-1"
              >确认密码</label
            >
            <input
              id="confirmPassword"
              v-model="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="再次输入密码"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">角色选择</label>
            <div class="flex space-x-4">
              <label class="flex items-center">
                <input
                  v-model="role"
                  type="radio"
                  :value="1"
                  class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span class="ml-2 text-sm text-gray-700">学生</span>
              </label>
              <label class="flex items-center">
                <input
                  v-model="role"
                  type="radio"
                  :value="2"
                  class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span class="ml-2 text-sm text-gray-700">教师</span>
              </label>
            </div>
          </div>
        </div>

        <div>
          <button
            type="submit"
            :disabled="loading"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? '注册中...' : '注册' }}
          </button>
        </div>

        <div class="text-center">
          <span class="text-sm text-gray-600">已有账号？</span>
          <button
            type="button"
            class="ml-1 text-sm font-medium text-primary-600 hover:text-primary-500"
            @click="goLogin"
          >
            立即登录
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
