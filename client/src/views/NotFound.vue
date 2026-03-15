<script setup lang="ts"></script>

<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center">
    <div class="text-center">
      <h1 class="text-6xl font-bold text-gray-300 mb-4">404</h1>
      <p class="text-xl text-gray-500 mb-8">页面不存在</p>
      <router-link
        to="/"
        class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700"
      >
        返回首页
      </router-link>
    </div>
  </div>
</template>
