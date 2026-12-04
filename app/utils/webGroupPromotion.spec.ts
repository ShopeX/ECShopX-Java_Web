import { describe, expect, it } from 'vitest'
import { mapPromotionTags, mergeMarketingTags } from './promotionTags'
import { RecommendationMatchTransformer } from '../infrastructure/transformers/recommendationMatchTransformer'
import { ProductTransformer } from '../infrastructure/transformers/productTransformer'
import { resolveRecommendationPriceDisplay } from './recommendationPrice'

describe('WEB does not support group promotions (ECX-11524)', () => {
  it.each(['group', 'single_group'])('hides %s from all tag sources', (type) => {
    const tag = { tag_type: type, promotion_tag: 'Group offer' }
    for (const source of [
      [tag],
      { promotion_activity: [tag] },
      { promotions: [tag] },
      { activity_info: [tag] },
      { activity_type: type },
      { activity_type: type, promotion_tag: 'Group offer' },
      { activityType: type, activityInfo: { promotion_tag: 'Group offer' } },
      { activity_info: { marketing_type: type } },
      { discount_info: [{ type, info: 'Group offer' }] },
      tag,
    ]) {
      expect(mapPromotionTags(source)).toEqual([])
    }
    expect(mergeMarketingTags([{ type, text: 'Group offer', variant: 'solid' }])).toEqual([])
  })

  it('keeps supported promotions alongside a group promotion', () => {
    const tags = mapPromotionTags({
      promotion_activity: [
        { tag_type: 'single_group', promotion_tag: 'Group offer' },
        { tag_type: 'full_minus', promotion_tag: 'Save 20' },
        { tag_type: 'normal', promotion_tag: 'Flash sale' },
      ],
    })
    expect(tags.map((tag) => tag.text)).toEqual(['Save 20', 'Flash sale'])
  })

  it('keeps normal list prices without exposing a group price', () => {
    const product = ProductTransformer.toModel({
      item_id: '6784', item_name: 'Product', price: 1000, member_price: 800,
      promotion_activity: [{ tag_type: 'single_group', activity_price: 500 }],
    })
    expect(product.price).toBe(1000)
    expect(product.memberPrice).toBe(800)
    expect(product).not.toHaveProperty('groupPrice')
    expect(product.marketingTags).toEqual([])
  })

  it.each([
    { activity_type: 'group' },
    { tag_type: 'single_group' },
    { activityType: 'single_group' },
    { promotion_activity: [{ tag_type: 'single_group', activity_price: 500 }] },
  ])('does not use a group activity price as a recommendation sale price: %j', (activity) => {
    const product = RecommendationMatchTransformer.toRecommendationList({ items: [{
      item_id: '6784', price: 1000, member_price: 800, activity_price: 500, ...activity,
    }] })[0]!
    expect(product).not.toHaveProperty('groupPrice')
    expect(product.activityPrice).toBeUndefined()
    expect(product.marketingTags).toEqual([])
    expect(resolveRecommendationPriceDisplay(product).displayPrice).toBe(8)
  })

  it('keeps supported recommendation activity prices', () => {
    const product = RecommendationMatchTransformer.toRecommendationList({ items: [{
      item_id: '6784', price: 1000, activity_type: 'limited_time_sale', activity_price: 500,
    }] })[0]!
    expect(resolveRecommendationPriceDisplay(product).displayPrice).toBe(5)
  })
})
