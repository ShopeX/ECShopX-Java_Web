<template>
  <div class="flex min-w-0 flex-col overflow-hidden">
    <button
      type="button"
      class="relative block aspect-square w-full min-w-0 overflow-hidden bg-[#f6f6f6]"
      :aria-label="product.name"
      @click="$emit('select')"
    >
      <img
        :src="product.image"
        :alt="product.name"
        class="absolute inset-0 h-full w-full object-cover"
        loading="lazy"
      />
    </button>

    <div class="flex min-h-[108px] flex-col gap-3 bg-[#f6f6f6] px-4 py-5">
      <h2 class="line-clamp-2 text-center text-sm font-medium leading-5 text-[#191a1d]">
        {{ product.name }}
      </h2>
      <p class="text-center font-['Inter',sans-serif] text-sm text-[#191a1d]">
        ￥{{ formatPrice(product.price) }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RecentlyViewedProduct } from '~/composables/useRecentlyViewed'

defineProps<{ product: RecentlyViewedProduct }>()
defineEmits<{ select: [] }>()

function formatPrice(price: number) {
  return Number(price || 0).toFixed(2)
}
</script>