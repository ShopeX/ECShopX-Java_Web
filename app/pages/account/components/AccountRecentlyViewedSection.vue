<template>
  <section
    class="mt-6 w-full min-w-0"
    data-testid="account-recently-viewed-section"
    aria-labelledby="account-recently-viewed-title"
  >
    <div class="mb-4 flex items-center justify-between gap-4">
      <h2 id="account-recently-viewed-title" class="text-[16px] font-medium leading-6 text-[#101828]">
        {{ t('account.recentlyViewed') }}
      </h2>
      <button
        v-if="items.length"
        type="button"
        class="shrink-0 text-[14px] leading-5 text-[#4a5565] transition-colors hover:text-[#191a1d]"
        data-testid="account-clear-recently-viewed"
        @click="onClear"
      >
        {{ t('account.clearRecentlyViewed') }}
      </button>
    </div>

    <template v-if="items.length">
      <!-- H5：横向滑动（与推荐商品一致） -->
      <div class="w-full overflow-x-auto scrollbar-hide pb-2 md:hidden">
        <div class="flex w-max gap-4">
          <div
            v-for="product in items"
            :key="product.id"
            class="w-[165px] shrink-0"
          >
            <RecentlyViewedCard :product="product" @select="goToProduct(product.id)" />
          </div>
        </div>
      </div>

      <!-- PC：左右箭头分批切换（与推荐商品一致） -->
      <div class="hidden w-full min-w-0 flex-col items-center md:flex">
        <div class="flex w-full min-w-0 items-center gap-4">
          <button
            type="button"
            class="flex h-10 w-10 shrink-0 items-center justify-center text-[#191a1d] transition-opacity disabled:cursor-not-allowed disabled:opacity-30"
            :disabled="!canGoPrev"
            :aria-label="t('account.recentlyViewedPrevBatch')"
            data-testid="account-recently-viewed-prev"
            @click="goPrev"
          >
            <UIcon name="i-heroicons-chevron-left" class="h-6 w-6" />
          </button>

          <div
            class="grid min-w-0 flex-1 gap-6"
            :style="{ gridTemplateColumns: `repeat(${pageSize}, minmax(0, 1fr))` }"
          >
            <RecentlyViewedCard
              v-for="product in pagedProducts"
              :key="product.id"
              :product="product"
              @select="goToProduct(product.id)"
            />
          </div>

          <button
            type="button"
            class="flex h-10 w-10 shrink-0 items-center justify-center text-[#191a1d] transition-opacity disabled:cursor-not-allowed disabled:opacity-30"
            :disabled="!canGoNext"
            :aria-label="t('account.recentlyViewedNextBatch')"
            data-testid="account-recently-viewed-next"
            @click="goNext"
          >
            <UIcon name="i-heroicons-chevron-right" class="h-6 w-6" />
          </button>
        </div>

        <div
          v-if="totalBatches > 1"
          class="mt-6 flex h-1 w-40 overflow-hidden rounded-full"
          role="tablist"
          :aria-label="t('account.recentlyViewedBatchIndicator')"
        >
          <button
            v-for="batchIndex in totalBatches"
            :key="batchIndex"
            type="button"
            class="h-full flex-1 transition-colors"
            :class="batchIndex - 1 === currentBatch ? 'bg-[#191a1d]' : 'bg-[#e5e5e5]'"
            :aria-label="t('account.recentlyViewedBatchLabel', { index: batchIndex })"
            @click="currentBatch = batchIndex - 1"
          />
        </div>
      </div>
    </template>

    <RecentlyViewedEmptyState v-else />
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import RecentlyViewedCard from './RecentlyViewedCard.vue'
import RecentlyViewedEmptyState from './RecentlyViewedEmptyState.vue'
import { useRecentlyViewed } from '~/composables/useRecentlyViewed'

const { t } = useI18n()
const localePath = useLocalePath()
const router = useRouter()
const { items, clear } = useRecentlyViewed()

const pageSize = 4
const currentBatch = ref(0)

const totalBatches = computed(() => {
  const count = items.value.length
  if (!count) return 0
  return Math.ceil(count / pageSize)
})

const pagedProducts = computed(() => {
  const start = currentBatch.value * pageSize
  return items.value.slice(start, start + pageSize)
})

const canGoPrev = computed(() => currentBatch.value > 0)
const canGoNext = computed(() => currentBatch.value < totalBatches.value - 1)

watch(items, () => {
  currentBatch.value = 0
})

function goPrev() {
  if (canGoPrev.value) currentBatch.value -= 1
}

function goNext() {
  if (canGoNext.value) currentBatch.value += 1
}

function onClear() {
  clear()
  currentBatch.value = 0
}

function goToProduct(id: string) {
  router.push(localePath(`/products/${id}`))
}
</script>

<style scoped>
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>