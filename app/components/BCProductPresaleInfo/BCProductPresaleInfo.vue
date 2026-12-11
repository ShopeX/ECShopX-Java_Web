<template>
  <section
    v-if="view.isPresale"
    class="flex w-full flex-col gap-2.5"
    data-testid="product-presale-info"
  >
    <template v-if="view.mode === 'deposit'">
      <div class="bg-[#f7f7f7] p-5">
        <div
          class="flex flex-col gap-4 min-[480px]:flex-row min-[480px]:items-center min-[480px]:gap-[50px]"
        >
          <h3
            class="shrink-0 font-['Noto_Sans_SC'] text-sm font-medium leading-normal text-[#080b08]"
          >
            {{ $t('ecx10653.sectionTitle') }}
          </h3>

          <ol
            class="flex min-w-0 flex-wrap items-center gap-[15px]"
            :aria-label="t('ecx10653.sectionTitle')"
          >
            <template v-for="(step, index) in depositFlowSteps" :key="step.icon">
              <li v-if="index > 0" class="flex items-center" aria-hidden="true">
                <UIcon name="i-icon-park-outline:double-right" class="size-4 text-[#E4E4E4]" />
              </li>
              <li class="flex items-center gap-[5px]">
                <span
                  class="flex size-[43px] shrink-0 items-center justify-center rounded-full bg-white"
                >
                  <UIcon :name="step.icon" class="size-6 text-[#60615E]" aria-hidden="true" />
                </span>
                <span
                  class="font-['Noto_Sans_SC'] text-[12.5px] font-medium leading-[1.35] text-[#686868]"
                >
                  {{ $t(step.labelKey) }}
                </span>
              </li>
            </template>
          </ol>
        </div>
      </div>

      <div
        v-if="balanceRange || deliveryDisplay || view.showDepositNonRefundableNote"
        class="flex flex-col px-5 font-['Noto_Sans_SC'] text-xs font-normal text-[#1a1d20]"
      >
        <div v-if="balanceRange" class="flex items-center gap-2 py-[5px]">
          <span class="w-[90px] shrink-0 leading-4">{{ $t('ecx10653.balancePayTime') }}：</span>
          <span class="leading-normal">{{ balanceRange }}</span>
        </div>
        <div v-if="deliveryDisplay" class="flex items-center gap-2 py-[5px]">
          <span class="w-[90px] shrink-0 leading-4">{{ $t('ecx10653.estimatedShip') }}：</span>
          <span class="leading-normal whitespace-nowrap">{{ deliveryDisplay }}</span>
        </div>
        <div
          v-if="view.showDepositNonRefundableNote"
          class="flex items-start gap-2 py-[5px]"
          data-testid="product-presale-deposit-note"
        >
          <span class="w-[90px] shrink-0 leading-4">{{ $t('ecx10653.depositNoteLabel') }}：</span>
          <span class="leading-normal whitespace-pre-wrap">{{ depositNoteText }}</span>
        </div>
      </div>
    </template>

    <template v-else>
      <div
        v-if="deliveryDisplay"
        class="bg-[#f7f7f7] px-5 py-2.5"
        data-testid="product-presale-full-ship"
      >
        <p class="font-['Noto_Sans_SC'] text-xs font-normal leading-normal text-[#1a1d20]">
          <span>{{ $t('ecx10653.estimatedShip') }}：</span>
          <span class="whitespace-nowrap">{{ deliveryDisplay }}</span>
        </p>
      </div>
    </template>

    <p
      v-if="view.ruleContent && !view.showDepositNonRefundableNote"
      class="px-5 font-['Noto_Sans_SC'] text-xs font-normal leading-5 text-[#4a5565] whitespace-pre-wrap"
      data-testid="product-presale-rule"
    >
      {{ view.ruleContent }}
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

const depositFlowSteps = [
  { icon: 'i-icon-park-outline:deposit', labelKey: 'ecx10653.stepDeposit' },
  { icon: 'i-icon-park-outline:bank-card-one', labelKey: 'ecx10653.stepBalance' },
  { icon: 'i-icon-park-outline:delivery', labelKey: 'ecx10653.stepShip' },
] as const
const balanceRange = computed(() =>
  formatPresaleRange(props.view.balanceStartAt, props.view.balanceEndAt, locale.value)
)

const deliveryDisplay = computed(() => {
  const text = props.view.deliveryText.trim()
  if (!text) return ''
  if (text.includes('发货')) return text
  return t('ecx10653.estimatedShipValue', { date: text })
})

/** 与小程序一致：自定义 rule_content 优先，否则用默认不可退说明 */
const depositNoteText = computed(() => {
  const custom = props.view.ruleContent.trim()
  return custom || t('ecx10653.depositNonRefundableNote')
})
</script>
