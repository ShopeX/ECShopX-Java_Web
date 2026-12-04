import { describe, expect, it } from 'vitest'
import { ProductTransformer } from './productTransformer'

describe('ProductTransformer presale member price', () => {
  it('keeps member price for normal goods', () => {
    const product = ProductTransformer.toModel({
      item_id: '1',
      item_name: '普通商品',
      price: 200,
      member_price: 100,
      pics: ['https://example.com/a.jpg'],
    })

    expect(product.memberPrice).toBe(100)
    expect(product.price).toBe(200)
  })

  it('hides member price on presale goods', () => {
    const product = ProductTransformer.toModel({
      item_id: '2',
      item_name: '预售商品',
      price: 200,
      member_price: 100,
      pics: ['https://example.com/b.jpg'],
      presale: { is_presale: true, presale_type: 'full' },
    })

    expect(product.memberPrice).toBe(0)
    expect(product.price).toBe(200)
  })
})
