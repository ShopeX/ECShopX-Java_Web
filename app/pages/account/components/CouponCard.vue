<template>
  <div class="min-w-0 w-full">
    <BCCouponCard
      :coupon="coupon"
      :show-action="false"
      :mobile-display="mobileDisplay"
      :test-id="testId"
    />
    <details class="border border-t-0 border-[#e5e7eb] px-4 py-3 text-sm">
      <summary class="cursor-pointer text-[#4a5565] focus-visible:outline-auto">
        {{ t('couponRules.details') }}
      </summary>
      <p class="mt-3 whitespace-pre-wrap break-words text-[#4a5565]">
        {{ coupon.ruleDescription?.trim() || t('couponRules.empty') }}
      </p>
    </details>
  </div>
</template>

<script setup lang="ts">
import BCCouponCard from '~/components/BCCouponCard/BCCouponCard.vue'
import type { ICouponModel } from '~/infrastructure/transformers'

const { t } = useI18n()

interface Props {
  /** 优惠券数据 */
  coupon: ICouponModel
  /** H5 展示态 */
  mobileDisplay?: boolean
  /** 测试标识 */
  testId?: string
}

defineOptions({
  name: 'CouponCard',
})

withDefaults(defineProps<Props>(), {
  mobileDisplay: false,
})
</script>

<style scoped></style>
