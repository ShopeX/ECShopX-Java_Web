<script setup lang="ts">
// 认证布局组件 - 使用简化版头部
</script>

<template>
  <div class="min-h-screen bg-gray-50 lg:h-screen lg:overflow-hidden">
    <!-- 简化版头部（仅 Logo 和基本导航） -->
    <!-- <HeaderBarSimple /> -->

    <!-- 页面内容区域 -->
    <main class="mx-auto lg:h-full">
      <slot />
    </main>

    <!-- Footer 区域（预留） -->
    <!-- <SpFooter /> -->
  </div>
</template>
