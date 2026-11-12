<template>
  <section
    v-if="view.isPresale"
    class="flex w-full flex-col gap-3 border border-[#bedbff] bg-[#f8fbff] px-4 py-4 text-[#191a1d]"
    data-testid="product-presale-info"
  >
    <h3 class="text-sm font-medium leading-5">
      {{ $t('ecx10653.sectionTitle') }}
    </h3>

    <div v-if="view.mode === 'deposit'" class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-center gap-2 text-xs text-[#4a5565]">
        <div class="flex flex-col items-center gap-1">
          <UIcon name="i-heroicons-banknotes" class="size-6 text-[#155dfc]" aria-hidden="true" />
          <span>{{ $t('ecx10653.stepDeposit') }}</span>
        </div>
        <span class="text-[#99a1af]" aria-hidden="true">»</span>
        <div class="flex flex-col items-center gap-1">
          <UIcon name="i-heroicons-credit-card" class="size-6 text-[#155dfc]" aria-hidden="true" />
          <span>{{ $t('ecx10653.stepBalance') }}</span>
        </div>
        <span class="text-[#99a1af]" aria-hidden="true">»</span>
        <div class="flex flex-col items-center gap-1">
          <UIcon name="i-heroicons-cube" class="size-6 text-[#155dfc]" aria-hidden="true" />
          <span>{{ $t('ecx10653.stepShip') }}</span>
        </div>
      </div>

      <dl class="flex flex-col gap-2 text-xs leading-5 text-[#4a5565]">
        <div v-if="balanceRange" class="flex gap-2">
          <dt class="shrink-0 text-[#6b7280]">{{ $t('ecx10653.balancePayTime') }}</dt>
          <dd>{{ balanceRange }}</dd>
        </div>
        <div v-if="deliveryDisplay" class="flex gap-2">
          <dt class="shrink-0 text-[#6b7280]">{{ $t('ecx10653.estimatedShip') }}</dt>
          <dd>{{ deliveryDisplay }}</dd>
        </div>
      </dl>
    </div>

    <p v-else class="text-xs leading-5 text-[#4a5565]">
      <span v-if="deliveryDisplay" class="text-[#6b7280]">{{ $t('ecx10653.estimatedShip') }}：</span>
      {{ deliveryDisplay }}
    </p>

    <p
      v-if="view.ruleContent"
      class="text-xs leading-5 text-[#4a5565] whitespace-pre-wrap"
      data-testid="product-presale-rule"
    >
      {{ view.ruleContent }}
    </p>

    <p
      v-if="view.showDepositNonRefundableNote"
      class="text-xs leading-5 text-[#b45309]"
      data-testid="product-presale-deposit-note"
    >
      {{ $t('ecx10653.depositNonRefundableNote') }}
    </p>
  </section>
</template>

<script setup lang="ts">
import type { IProductPresaleView } from '~/types/api/presale'
import { formatPresaleRange } from '~/utils/productPresale'

interface Props {
  view: IProductPresaleView
}

const props = defineProps<Props>()

const { locale, t } = useI18n()

const balanceRange = computed(() =>
  formatPresaleRange(props.view.balanceStartAt, props.view.balanceEndAt, locale.value)
)

const deliveryDisplay = computed(() => {
  const text = props.view.deliveryText.trim()
  if (!text) return ''
  if (text.includes('发货')) return text
  return t('ecx10653.estimatedShipValue', { date: text })
})
</script>
