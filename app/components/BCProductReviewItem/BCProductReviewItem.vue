<template>
  <article class="flex flex-col gap-3 border-b border-[#e5e5e5] py-5 last:border-b-0">
    <div class="flex items-center gap-2">
      <img
        v-if="review.avatar"
        :src="review.avatar"
        :alt="review.userName || $t('464b6330.d9c4a6')"
        class="size-9 shrink-0 rounded-full object-cover"
      />
      <div
        v-else
        class="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e5e5e5]"
      >
        <UIcon name="i-heroicons-user" class="size-5 text-[#4a5565]" />
      </div>
      <div class="min-w-0 flex-1">
        <p class="text-sm leading-5 text-[#364153]">
          {{ review.userName || $t('464b6330.d9c4a6') }}
        </p>
        <div v-if="showMeta" class="mt-1 flex flex-wrap items-center gap-2 text-xs leading-4 text-[#8f99aa]">
          <div v-if="review.star > 0" class="flex items-center gap-0.5">
            <UIcon
              v-for="starIndex in 5"
              :key="`${review.id}-star-${starIndex}`"
              name="i-heroicons-star-solid"
              class="size-3.5"
              :class="starIndex <= review.star ? 'text-[#fdc700]' : 'text-[#e5e7eb]'"
            />
          </div>
          <span v-if="formattedDate">{{ formattedDate }}</span>
          <span v-if="review.itemSpecDesc" class="truncate">{{ review.itemSpecDesc }}</span>
        </div>
      </div>
    </div>

    <p class="text-sm leading-5 text-[#364153]">
      {{ review.content }}
    </p>

    <div v-if="review.photos.length" class="flex flex-wrap gap-3">
      <div
        v-for="(photo, photoIndex) in review.photos"
        :key="`${review.id}-${photoIndex}`"
        class="size-20 overflow-hidden"
      >
        <img
          :src="photo"
          :alt="$t('2d7e67bc.b5735e', { index: photoIndex + 1 })"
          class="size-full object-cover"
        />
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { ProductReviewItem } from '~/composables/useProductReviews'

interface Props {
  review: ProductReviewItem
  showMeta?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showMeta: false,
})

const formattedDate = computed(() => {
  const timestamp = Number(props.review.createdTime)
  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return ''
  }

  const date = new Date(timestamp * 1000)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${month}-${day}`
})
</script>
