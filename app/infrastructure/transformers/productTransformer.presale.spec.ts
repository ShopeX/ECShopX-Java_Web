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

  it('keeps detail toModel without list stock mapping', () => {
    const detail = ProductTransformer.toModel({
      item_id: '9',
      item_name: '商详',
      price: 100,
      pics: ['https://example.com/z.jpg'],
      store: 8,
      presale: {
        is_presale: true,
        presale_type: 'deposit',
        presale_stock_total: 5,
      },
    })

    expect(detail.stock).toBeUndefined()
  })

  it('maps presale deposit tag and presale_stock_total for list items', () => {
    const product = ProductTransformer.toListModel({
      item_id: '3',
      item_name: '定金预售',
      price: 200,
      member_price: 100,
      store: 99,
      pics: ['https://example.com/c.jpg'],
      presale: {
        is_presale: true,
        presale_type: 'deposit',
        presale_stock_total: 5,
      },
    })

    expect(product.stock).toBe(5)
    expect(product.marketingTags?.[0]?.type).toBe('presale_deposit')
  })

  it('uses store for normal goods and ignores store when presale', () => {
    const normal = ProductTransformer.toListModel({
      item_id: '4',
      item_name: '普通',
      price: 100,
      pics: ['https://example.com/d.jpg'],
      store: 12,
    })
    expect(normal.stock).toBe(12)

    const presaleSoldOut = ProductTransformer.toListModel({
      item_id: '5',
      item_name: '预售无库存',
      price: 100,
      pics: ['https://example.com/e.jpg'],
      store: 99,
      presale: { is_presale: true, presale_type: 'full' },
    })
    expect(presaleSoldOut.stock).toBe(0)
  })
})
