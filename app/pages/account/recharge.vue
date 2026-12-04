<script setup lang="ts">
/**
 * PC 储值页以 /account/balance 为准（Figma 160:1199 合一布局）。
 * 保留本路由仅作兼容跳转；勿用 definePageMeta 内联 middleware（会反复重生 middleware.mjs）。
 */
definePageMeta({
  layout: 'default',
})

const localePath = useLocalePath()
await navigateTo(localePath('/account/balance'), { replace: true })
</script>

<template>
  <div class="min-h-screen bg-white" data-testid="account-recharge-page" />
</template>
