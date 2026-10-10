import type { Ref } from 'vue'
import { formatMoneyFen } from '~/utils/currencyFormat'
import { useItemPriceSettingState } from '~/composables/useItemPriceSetting'
import { shouldShowMarketPrice } from '~/utils/itemPriceSetting'

interface ProductPriceRefs {
  salePriceCents: Ref<number>
  marketPriceCents: Ref<number>
  memberPriceCents: Ref<number>
}

/**
 * 商品价格展示（对齐小程序 SpGoodsPrice）
 *
 * - 无会员价优惠：销售价 + 划线市场价（受通用设置 item_page.market_price 约束）
 * - 有会员价（member_price < price）：会员价 + 销售价，不展示市场价
 */
export function useProductPriceDisplay({
  salePriceCents,
  marketPriceCents,
  memberPriceCents,
}: ProductPriceRefs) {
  const { allowItemMarketPrice } = useItemPriceSettingState()

  const hasMemberPrice = computed(() => {
    return (
      memberPriceCents.value > 0 && memberPriceCents.value < salePriceCents.value
    )
  })

  const showMarketPrice = computed(() => {
    return shouldShowMarketPrice({
      salePriceCents: salePriceCents.value,
      marketPriceCents: marketPriceCents.value,
      hasMemberPrice: hasMemberPrice.value,
      allowMarketPrice: allowItemMarketPrice.value,
    })
  })

  const finalPriceCents = computed(() => {
    if (hasMemberPrice.value) {
      return memberPriceCents.value
    }
    return salePriceCents.value
  })

  const formatPriceYuan = (priceCents: number) => {
    return (priceCents / 100).toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  const formatDisplayFromFen = (priceCents: number) => formatMoneyFen(priceCents)

  return {
    hasMemberPrice,
    showMarketPrice,
    finalPriceCents,
    formatPriceYuan,
    formatDisplayFromFen,
  }
}
