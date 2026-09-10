import type { ProductRecommendation } from '~/components/BCProductRecommendations/types'
import { mapPromotionTags } from '~/utils/promotionTags'

export class RecommendationMatchTransformer {
  private static pickImage(item: Record<string, any>): string {
    const pics = item.pics

    if (Array.isArray(pics) && pics.length > 0) {
      return String(pics[0] ?? '')
    }

    if (typeof pics === 'string' && pics.length > 0) {
      return pics
    }

    return String(item.image ?? item.item_image ?? item.cover ?? '')
  }

  static toRecommendationList(response: any): ProductRecommendation[] {
    const items = response?.items ?? []
    const list = Array.isArray(items) ? items : []

    return list.map((item: any) => {
      const price = Number(item.price ?? 0) / 100
      const marketPriceRaw = item.market_price ?? item.marketPrice
      const marketPrice =
        marketPriceRaw != null && marketPriceRaw !== '' ? Number(marketPriceRaw) / 100 : undefined

      const matchedMainItemId = item.matched_main_item_id ?? item.matchedMainItemId

      return {
        id: String(item.item_id ?? item.goods_id ?? item.itemId ?? ''),
        name: String(item.item_name ?? item.itemName ?? ''),
        price,
        ...(marketPrice != null && Number.isFinite(marketPrice) ? { marketPrice } : {}),
        ...(matchedMainItemId != null && matchedMainItemId !== ''
          ? { matchedMainItemId: String(matchedMainItemId) }
          : {}),
        ...(item.distributor_id != null
          ? { distributorId: Number(item.distributor_id) }
          : {}),
        image: this.pickImage(item),
        marketingTags: mapPromotionTags(item),
      }
    })
  }
}
