import { findMatchedSpecItem, type ProductSpecItem } from './productSku'

interface GroupPriceData {
  activity_type?: unknown
  act_price?: unknown
  promotion_activity?: unknown
  spec_items?: ProductSpecItem[]
}

function positivePrice(value: unknown): number {
  const price = Number(value)
  return Number.isFinite(price) && price > 0 ? price : 0
}

/** List APIs expose single_group tags; detail APIs expose group act_price per SKU. */
export function resolveGroupPriceCents(
  data: GroupPriceData | null | undefined,
  specId = ''
): number {
  if (!data) return 0
  if (data.activity_type === 'group') {
    const sku = data.spec_items?.length ? findMatchedSpecItem(data.spec_items, specId) : null
    return positivePrice(
      sku ? (sku as unknown as Record<string, unknown>).act_price : data.act_price
    )
  }
  const activities = Array.isArray(data.promotion_activity)
    ? data.promotion_activity
    : Object.values((data.promotion_activity || {}) as Record<string, unknown>)
  for (const activity of activities) {
    if (activity && typeof activity === 'object') {
      const tag = activity as Record<string, unknown>
      if (tag.tag_type === 'single_group') return positivePrice(tag.activity_price)
    }
  }
  return 0
}
