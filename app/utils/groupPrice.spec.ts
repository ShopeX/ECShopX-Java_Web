import { describe, expect, it } from 'vitest'
import { resolveGroupPriceCents } from './groupPrice'
import { ProductTransformer } from '../infrastructure/transformers/productTransformer'
import { RecommendationMatchTransformer } from '../infrastructure/transformers/recommendationMatchTransformer'

describe('group price', () => {
  it('reads list group tags without using unrelated activity prices', () => {
    expect(
      resolveGroupPriceCents({
        promotion_activity: [
          { tag_type: 'limited_time_sale', activity_price: 200 },
          { tag_type: 'single_group', activity_price: '300' },
        ],
      })
    ).toBe(300)
    expect(
      resolveGroupPriceCents({ promotion_activity: [{ tag_type: 'normal', activity_price: 200 }] })
    ).toBe(0)
  })
  it('reads single SKU detail group prices', () => {
    expect(resolveGroupPriceCents({ activity_type: 'group', act_price: '500' })).toBe(500)
  })
  it('uses the selected SKU and does not fall back to another SKU price', () => {
    const data = {
      activity_type: 'group',
      act_price: 500,
      spec_items: [
        { custom_spec_id: 'red', act_price: 600 },
        { custom_spec_id: 'blue', act_price: 700 },
      ],
    }
    expect(resolveGroupPriceCents(data, 'red')).toBe(600)
    expect(resolveGroupPriceCents(data, 'blue')).toBe(700)
  })
  it.each([
    null,
    undefined,
    {},
    { activity_type: 'group', act_price: -1 },
    { activity_type: 'group', act_price: 'bad' },
  ])('hides absent or invalid group prices %j', (data) => {
    expect(resolveGroupPriceCents(data)).toBe(0)
  })
  it('does not expose group price through WEB product list transformation', () => {
    const product = ProductTransformer.toModel({
      item_id: '1',
      itemName: 'test',
      price: 1000,
      promotion_activity: [{ tag_type: 'single_group', activity_price: 500 }],
    })
    expect(product).not.toHaveProperty('groupPrice')
    expect(product.price).toBe(1000)
  })
  it('does not expose group price in WEB recommendation cards', () => {
    const [product] = RecommendationMatchTransformer.toRecommendationList({
      items: [
        {
          item_id: '1',
          price: 1000,
          promotion_activity: [{ tag_type: 'single_group', activity_price: '500' }],
        },
      ],
    })
    expect(product).not.toHaveProperty('groupPrice')
    expect(product.price).toBe(10)
  })
})
