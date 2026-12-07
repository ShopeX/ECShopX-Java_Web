<template>
  <div
    class="relative flex h-[40px] min-w-0 flex-1 items-center rounded-lg border border-[#e5e7eb] bg-[#f9fafb] lg:flex-none lg:w-[200px] lg:rounded-none lg:bg-white"
  >
    <span
      class="pointer-events-none flex min-w-0 flex-1 items-center gap-2 pl-3"
      :class="clearable && modelValue ? 'pr-1' : 'pr-3'"
    >
      <span class="truncate text-[14px] text-[#364153]">{{ displayLabel }}</span>
    </span>
    <button
      v-if="clearable && modelValue"
      type="button"
      class="relative z-20 flex h-8 w-8 shrink-0 items-center justify-center text-[#9ca3af] transition-colors hover:text-[#364153]"
      :aria-label="clearLabel"
      :data-testid="clearTestId"
      @click.stop="clearSelection"
    >
      <UIcon name="i-heroicons-x-mark" class="h-4 w-4" />
    </button>
    <UIcon
      name="i-heroicons-chevron-down"
      class="pointer-events-none mr-3 h-4 w-4 shrink-0 text-[#9ca3af]"
    />
    <select
      :value="modelValue"
      class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      :data-testid="testId"
      @change="onChange"
    >
      <option value="">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: string
    placeholder: string
    options: { value: string; label: string }[]
    testId?: string
    clearTestId?: string
    clearLabel?: string
    clearable?: boolean
  }>(),
  {
    clearable: true,
    clearLabel: 'Clear',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: []
  clear: []
}>()

const selectedLabel = computed(() => {
  const found = props.options.find((item) => item.value === props.modelValue)
  return found?.label || ''
})

const displayLabel = computed(() => selectedLabel.value || props.placeholder)

function onChange(event: Event) {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
  emit('change')
}

function clearSelection() {
  emit('update:modelValue', '')
  emit('clear')
  emit('change')
}
</script>