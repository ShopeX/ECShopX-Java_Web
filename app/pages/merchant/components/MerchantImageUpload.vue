<template>
  <div class="flex flex-col gap-2">
    <label v-if="label" class="text-sm leading-5 text-[#364153]">
      <span v-if="required" class="text-[#fb2c36]">*</span>
      {{ label }}
    </label>
    <div class="flex flex-wrap gap-3">
      <div
        v-if="modelValue"
        class="relative h-[100px] w-[100px] overflow-hidden bg-[#f3f4f6]"
      >
        <img :src="modelValue" alt="" class="h-full w-full object-cover" />
        <button
          type="button"
          class="absolute right-1 top-1 flex h-5 w-5 items-center justify-center bg-black/60 text-xs text-white"
          @click="emit('update:modelValue', '')"
        >
          ×
        </button>
      </div>
      <label
        v-else
        class="relative flex h-[100px] w-[100px] cursor-pointer flex-col items-center justify-center gap-1 bg-[#f3f4f6] text-[#4a5565]"
      >
        <UIcon name="i-heroicons-camera" class="size-6" />
        <span class="text-[10px] leading-[14px]">{{ t('merchantSettlement.uploadImage') }}</span>
        <input
          type="file"
          accept="image/*"
          class="hidden"
          :disabled="uploading"
          @change="onPick"
        />
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { uploadApiClient } from '~/infrastructure/http/clients'

defineProps<{
  modelValue: string
  label?: string
  required?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const { t } = useI18n()
const toast = useToastMessage()
const uploading = ref(false)

async function onPick(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const result = await uploadApiClient.uploadImage({ file, group: 'merchant' })
    emit('update:modelValue', result.url)
  } catch (error: any) {
    toast.show(error?.message || t('merchantSettlement.uploadFailed'))
  } finally {
    uploading.value = false
    input.value = ''
  }
}
</script>
