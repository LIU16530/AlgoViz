import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'
import { login, register, getUserInfo, logout } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<User | null>(null)
  const loading = ref(false)

  const isLoggedIn = computed(() => !!token.value)
  const isTeacher = computed(() => user.value?.role === 2)

  function initUser() {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        user.value = JSON.parse(userStr)
      } catch {
        user.value = null
        localStorage.removeItem('user')
      }
    }
  }

  initUser()

  async function loginAction(username: string, password: string) {
    loading.value = true
    try {
      const res = await login(username, password)
      token.value = res.data.token
      user.value = res.data.user
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      return res
    } finally {
      loading.value = false
    }
  }

  async function registerAction(username: string, password: string, role: number, email?: string) {
    loading.value = true
    try {
      const res = await register(username, password, role, email)
      return res
    } finally {
      loading.value = false
    }
  }

  async function fetchUserInfo() {
    if (!token.value) return
    loading.value = true
    try {
      const res = await getUserInfo()
      user.value = res.data
      localStorage.setItem('user', JSON.stringify(res.data))
    } finally {
      loading.value = false
    }
  }

  async function logoutAction() {
    await logout()
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    token,
    user,
    loading,
    isLoggedIn,
    isTeacher,
    loginAction,
    registerAction,
    fetchUserInfo,
    logoutAction,
    initUser,
  }
})
