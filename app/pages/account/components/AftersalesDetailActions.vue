<template>
  <div
    class="flex flex-wrap items-center justify-end gap-[16px]"
    :class="variant === 'desktop' ? 'hidden pb-[32px] lg:flex' : 'px-4 pb-[32px] lg:hidden'"
  >
    <button
      type="button"
      class="border border-[#0f0f10] bg-white font-medium leading-4 text-[#0f0f10] transition hover:opacity-80"
      :class="
        variant === 'desktop'
          ? 'h-[50px] px-[32px] text-[14px]'
          : 'h-[36px] shrink-0 px-[16px] text-[12px]'
      "
      data-testid="aftersales-contact-support"
      @click="$emit('contact-support')"
    >
      {{ t('932460cc.b66060') }}
    </button>
    <button
      v-for="button in buttons"
      :key="button.type"
      type="button"
      class="border border-[#0f0f10] font-medium leading-4 text-[#0f0f10] transition hover:opacity-80"
      :class="[
        variant === 'desktop' ? 'h-[50px] px-[32px] text-[14px]' : 'h-[36px] px-[24px] text-[12px]',
        button.primary ? 'bg-[#0f0f10] text-white' : 'bg-white',
      ]"
      @click="$emit('action', button)"
    >
      {{ button.name }}
    </button>
  </div>
</template>

<script setup lang="ts">
import type { AftersalesActionButton } from '~/utils/aftersalesActions'

defineProps<{
  buttons: AftersalesActionButton[]
  variant: 'desktop' | 'mobile'
}>()

defineEmits<{
  (e: 'action', button: AftersalesActionButton): void
  (e: 'contact-support'): void
}>()

const { t } = useI18n()
</script>