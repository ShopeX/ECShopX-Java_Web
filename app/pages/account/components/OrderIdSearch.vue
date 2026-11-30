<template>
  <form
    class="flex w-full items-center gap-2 lg:max-w-[420px]"
    role="search"
    @submit.prevent="emit('search', modelValue)"
  >
    <input
      :value="modelValue"
      type="text"
      :placeholder="t('account.orderIdSearchPlaceholder')"
      :aria-label="t('account.orderIdSearchPlaceholder')"
      class="h-10 min-w-0 flex-1 border border-[#d1d5dc] bg-white px-3 text-sm text-[#191a1d] outline-none focus:border-[#191a1d]"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <button
      v-if="modelValue"
      type="button"
      class="h-10 shrink-0 px-2 text-sm text-[#4a5565] hover:text-[#191a1d]"
      @click="clearSearch"
    >
      {{ t('account.clearSearch') }}
    </button>
    <button
      type="submit"
      class="h-10 shrink-0 bg-[#0f0f10] px-4 text-sm font-medium text-white hover:opacity-90"
    >
      {{ t('account.search') }}
    </button>
  </form>
</template>

<script setup lang="ts">
defineProps<{ modelValue: string }>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
  search: [value: string]
}>()
const { t } = useI18n()

function clearSearch() {
  emit('update:modelValue', '')
  emit('search', '')
}
</script>
