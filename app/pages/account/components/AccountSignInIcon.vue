<template>
  <svg
    class="shrink-0"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
  >
    <g stroke="currentColor" :stroke-width="strokeWidth">
      <path
        stroke-linejoin="round"
        d="M5 19h38v22a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zm0-9a2 2 0 0 1 2-2h34a2 2 0 0 1 2 2v9H5z"
      />
      <path stroke-linecap="round" stroke-linejoin="round" d="m16 31 6 6 12-12" />
      <path stroke-linecap="round" d="M16 5v8m16-8v8" />
    </g>
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ strokeWidth?: number | string }>(), {
  strokeWidth: 2.53,
})
</script>
