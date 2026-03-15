import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页' },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '注册' },
  },
  {
    path: '/sort',
    name: 'SortVisualization',
    component: () => import('@/views/SortVisualization.vue'),
    meta: { title: '排序算法可视化' },
  },
  {
    path: '/tree',
    name: 'TreeVisualization',
    component: () => import('@/views/TreeVisualization.vue'),
    meta: { title: '二叉树遍历可视化' },
  },
  {
    path: '/editor',
    name: 'CodeEditor',
    component: () => import('@/views/CodeEditorPage.vue'),
    meta: { title: '代码编辑器', requiresAuth: true },
  },
  {
    path: '/teacher',
    name: 'Teacher',
    component: () => import('@/views/Teacher/index.vue'),
    meta: { title: '教师端', requiresAuth: true, requiresTeacher: true },
    redirect: '/teacher/cases',
    children: [
      {
        path: 'cases',
        name: 'CaseList',
        component: () => import('@/views/Teacher/CaseList.vue'),
        meta: { title: '案例管理' },
      },
      {
        path: 'cases/create',
        name: 'CaseCreate',
        component: () => import('@/views/Teacher/CaseEditor.vue'),
        meta: { title: '创建案例' },
      },
      {
        path: 'cases/:id/edit',
        name: 'CaseEdit',
        component: () => import('@/views/Teacher/CaseEditor.vue'),
        meta: { title: '编辑案例' },
      },
      {
        path: 'shares',
        name: 'ShareManage',
        component: () => import('@/views/Teacher/ShareManage.vue'),
        meta: { title: '分享管理' },
      },
    ],
  },
  {
    path: '/share/:code',
    name: 'ShareView',
    component: () => import('@/views/ShareView.vue'),
    meta: { title: '分享案例' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '页面不存在' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to, _from, next) => {
  document.title = `${to.meta.title || '代码折纸'} - 代码折纸`

  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  let user = userStr ? JSON.parse(userStr) : null

  if (to.meta.requiresAuth) {
    if (!token) {
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }

    if (!user) {
      try {
        const { useUserStore } = await import('@/store/user')
        const userStore = useUserStore()
        await userStore.fetchUserInfo()
        user = userStore.user
      } catch (error) {
        console.error('获取用户信息失败:', error)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        next({ name: 'Login', query: { redirect: to.fullPath } })
        return
      }
    }
  }

  if (to.meta.requiresTeacher && user?.role !== 2) {
    console.warn('非教师用户尝试访问教师端')
    next({ name: 'Home' })
    return
  }

  next()
})

export default router
