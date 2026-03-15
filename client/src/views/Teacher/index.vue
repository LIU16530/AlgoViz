<script setup lang="ts"></script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <router-link to="/" class="text-xl font-bold text-primary-600">代码折纸</router-link>
          <h1 class="text-lg font-semibold text-gray-900">教师端</h1>
          <div></div>
        </div>
      </div>
    </header>

    <div class="flex">
      <aside class="w-64 bg-white shadow-sm min-h-screen">
        <nav class="p-4 space-y-2">
          <router-link
            to="/teacher/cases"
            class="block px-4 py-2 rounded-lg hover:bg-gray-100"
            active-class="bg-primary-50 text-primary-600"
          >
            案例管理
          </router-link>
          <router-link
            to="/teacher/shares"
            class="block px-4 py-2 rounded-lg hover:bg-gray-100"
            active-class="bg-primary-50 text-primary-600"
          >
            分享管理
          </router-link>
        </nav>
      </aside>

      <main class="flex-1 p-8">
        <router-view />
      </main>
    </div>
  </div>
</template>
