<template>
  <div class="min-h-screen bg-white px-4 pb-12 pt-4 lg:px-[128px]">
    <button
      type="button"
      class="mb-6 flex items-center gap-1 text-[#191a1d]"
      @click="handleBack"
    >
      <UIcon name="i-heroicons-chevron-left" class="h-5 w-5" />
      <span class="text-[16px] font-medium">{{ t('932460cc.f33f84') }}</span>
    </button>

    <div class="mx-auto max-w-[480px] border border-[#e5e7eb] p-4">
      <label class="mb-4 flex flex-col gap-2">
        <span class="text-[14px] text-[#364153]">物流公司</span>
        <select
          v-model="courierIndex"
          class="h-11 border border-[#d1d5dc] px-3 text-[14px] text-[#191a1d]"
          data-testid="aftersales-sendback-courier"
        >
          <option v-for="(courier, index) in couriers" :key="courier.code" :value="index">
            {{ courier.name }}
          </option>
        </select>
      </label>

      <label class="mb-6 flex flex-col gap-2">
        <span class="text-[14px] text-[#364153]">运单号</span>
        <input
          v-model="logiNo"
          type="text"
          class="h-11 border border-[#d1d5dc] px-3 text-[14px] text-[#191a1d]"
          placeholder="请输入运单号"
          data-testid="aftersales-sendback-logi-no"
        />
      </label>

      <button
        type="button"
        class="h-11 w-full bg-[#0f0f10] text-[14px] font-medium text-white disabled:opacity-50"
        :disabled="submitting"
        data-testid="aftersales-sendback-submit"
        @click="submit"
      >
        {{ submitting ? '提交中…' : '提交' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { aftersalesApiClient } from '~/infrastructure/http/clients/AftersalesApiClient'
import { canSubmitAftersalesSendback } from '~/utils/aftersalesActions'
import { AFTERSALES_COURIERS } from '~/utils/aftersalesCouriers'

definePageMeta({ layout: 'default' })

const route = useRoute()
const localePath = useLocalePath()
const toast = useToastMessage()
const { t } = useI18n()

const couriers = AFTERSALES_COURIERS
const courierIndex = ref(0)
const logiNo = ref('')
const submitting = ref(false)

const aftersalesBn = computed(() => String(route.query.bn || ''))
const itemId = computed(() => String(route.query.itemId || ''))

async function submit() {
  if (!aftersalesBn.value) {
    toast.show('缺少售后单号')
    return
  }

  const courier = couriers[courierIndex.value]
  const checked = canSubmitAftersalesSendback({
    corpCode: courier?.code,
    logiNo: logiNo.value,
  })
  if (!checked.ok) {
    toast.show(checked.message || '请补全物流信息')
    return
  }

  submitting.value = true
  try {
    await aftersalesApiClient.sendbackAftersales({
      aftersales_bn: aftersalesBn.value,
      corp_code: courier?.code ?? '',
      logi_no: logiNo.value.trim(),
    })
    toast.show('提交成功')
    await navigateTo(
      localePath({
        path: `/account/aftersales/${aftersalesBn.value}`,
        query: itemId.value ? { itemId: itemId.value } : {},
      })
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '提交失败'
    toast.show(message)
  } finally {
    submitting.value = false
  }
}

function handleBack() {
  if (aftersalesBn.value) {
    navigateTo(
      localePath({
        path: `/account/aftersales/${aftersalesBn.value}`,
        query: itemId.value ? { itemId: itemId.value } : {},
      })
    )
    return
  }
  navigateTo(localePath('/account/aftersales'))
}
</script>