<template>
  <div data-testid="order-detail-info" class="flex flex-col gap-[16px] items-start w-full">
    <p class="text-[16px] font-medium leading-5 text-[#191a1d]">{{ t('932460cc.a6d10d') }}</p>
    <div class="flex flex-col gap-[8px] w-full">
      <!-- 订单编号 -->
      <div class="flex items-center justify-between">
        <span class="text-[14px] leading-5 text-[#4a5565] shrink-0">{{
          t('de8076e6.1e8dc2')
        }}</span>
        <div class="flex items-center gap-[8px]">
          <span
            data-testid="order-id"
            class="text-[14px] font-medium leading-5 text-[#191a1d] break-all text-right"
          >
            {{ orderId }}
          </span>
          <button
            type="button"
            v-copy="orderId"
            class="shrink-0 text-[#6b7280] hover:text-[#191a1d] transition-colors"
            :title="t('1cc0f760.a2da82')"
          >
            <UIcon name="i-heroicons-document-duplicate" class="w-4 h-4" />
          </button>
        </div>
      </div>
      <!-- 下单时间 -->
      <div class="flex items-center justify-between">
        <span class="text-[14px] leading-5 text-[#4a5565] whitespace-nowrap">{{
          t('de8076e6.2240cc')
        }}</span>
        <span
          data-testid="order-create-time"
          class="text-[14px] font-medium leading-5 text-[#191a1d]"
        >
          {{ createTime }}
        </span>
      </div>
      <!-- 金额明细 -->
      <div class="flex items-center justify-between">
        <span class="text-[14px] leading-5 text-[#4a5565] whitespace-nowrap">{{
          t('1cc0f760.a03deb')
        }}</span>
        <span class="text-[14px] font-medium leading-5 text-[#191a1d]">{{
          formatAmount(itemFee)
        }}</span>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-[14px] leading-5 text-[#4a5565] whitespace-nowrap">{{
          t('ecx10653.promotionLabel')
        }}</span>
        <span class="text-[14px] font-medium leading-5 text-[#191a1d]"
          >{{ parseAmount(promotionDiscount) > 0 ? '- ' : ''
          }}{{ formatAmount(promotionDiscount) }}</span
        >
      </div>
      <div class="flex items-center justify-between">
        <span class="text-[14px] leading-5 text-[#4a5565] whitespace-nowrap">{{
          t('ee3264ed.2f3635')
        }}</span>
        <span class="text-[14px] font-medium leading-5 text-[#191a1d]"
          >{{ parseAmount(couponDiscount) > 0 ? '- ' : '' }}{{ formatAmount(couponDiscount) }}</span
        >
      </div>
      <div class="flex items-center justify-between">
        <span class="text-[14px] leading-5 text-[#4a5565] whitespace-nowrap">{{
          t('ee3264ed.d443a9')
        }}</span>
        <span class="text-[14px] font-medium leading-5 text-[#191a1d]"
          >{{ parseAmount(pointFee) > 0 ? '- ' : '' }}{{ formatAmount(pointFee) }}</span
        >
      </div>
      <div class="flex items-center justify-between">
        <span class="text-[14px] leading-5 text-[#4a5565] whitespace-nowrap">{{
          t('ee3264ed.9a935b')
        }}</span>
        <span class="text-[14px] font-medium leading-5 text-[#191a1d]">{{
          formatAmount(freightFee)
        }}</span>
      </div>
      <!-- 合计 / 实付金额 -->
      <div class="flex items-center justify-between">
        <span class="text-[14px] font-semibold leading-5 text-[#191a1d] whitespace-nowrap">{{
          hasAmountSplit ? t('de8076e6.450efd') : t('1cc0f760.94a7de')
        }}</span>
        <span data-testid="total-fee" class="text-[14px] font-semibold leading-5 text-[#191a1d]">{{
          formatAmount(totalFee)
        }}</span>
      </div>
    </div>

    <!-- 定金预售：合计拆定金 / 尾款 -->
    <div
      v-if="hasAmountSplit"
      class="flex w-full flex-col gap-[16px] border-t border-[#e5e7eb] pt-[16px]"
      data-testid="order-detail-presale-split"
    >
      <div v-if="depositAmount" class="flex items-center justify-between">
        <span class="text-[14px] leading-5 text-[#4a5565] whitespace-nowrap">{{
          depositPaid ? t('ecx10653.depositPaidRow') : t('ecx10653.depositRow')
        }}</span>
        <span
          data-testid="order-detail-deposit"
          class="text-[14px] font-medium leading-5 text-[#191a1d]"
          >{{ formatAmount(depositAmount) }}</span
        >
      </div>
      <div v-if="tailAmount" class="flex items-center justify-between">
        <span class="text-[14px] leading-5 text-[#4a5565] whitespace-nowrap">{{
          tailPaid ? t('ecx10653.tailPaidRow') : t('ecx10653.tailRow')
        }}</span>
        <span
          data-testid="order-detail-tail"
          class="text-[14px] font-medium leading-5 text-[#191a1d]"
          >{{ formatAmount(tailAmount) }}</span
        >
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatOrderAmountDisplay } from '~/utils/currencyFormat'
const { t } = useI18n()

interface Props {
  orderId: string
  createTime: string
  itemFee: string
  freightFee: string
  discountFee?: string
  promotionDiscount: string
  couponDiscount: string
  memberDiscount?: string
  pointFee: string
  totalFee: string
  /** 定金预售：合计拆定金 / 尾款（已格式化的元字符串） */
  depositAmount?: string
  tailAmount?: string
  /** 定金是否已支付（决定「定金 / 定金 (已付)」文案） */
  depositPaid?: boolean
  /** 尾款是否已支付（决定「尾款 / 尾款 (已付)」文案） */
  tailPaid?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  depositAmount: '',
  tailAmount: '',
  depositPaid: false,
  tailPaid: false,
})

/** 定金预售拆分行：有定金或尾款金额时展示，同时「实付金额」改为「合计」 */
const hasAmountSplit = computed(() => Boolean(props.depositAmount || props.tailAmount))

function parseAmount(value?: string) {
  return parseFloat(String(value || '0').replace(/,/g, '')) || 0
}

function formatAmount(value: string) {
  return formatOrderAmountDisplay(value)
}
</script>
