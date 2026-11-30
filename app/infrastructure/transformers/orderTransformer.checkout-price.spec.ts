import { beforeEach, describe, expect, it } from 'vitest'
import { OrderTransformer } from './orderTransformer'
import { resetCurrencySymbol } from '~/utils/currencyFormat'

describe('checkout item payable price', () => {
  beforeEach(() => {
    resetCurrencySymbol()
  })

  it('keeps the sale price when the line has no discount allocation', () => {
    const item = OrderTransformer.toCheckoutItemModel({
      item_id: '1',
      item_name: 'plain',
      price: 150,
      market_price: 0,
      num: 1,
      discount_fee: 0,
    })

    expect(item.subtotalDisplay).toBe('¥1.50')
    expect(item.price).toBe(1.5)
    expect(item.marketPrice).toBe(0)
  })

  it('shows the allocated payable amount and strikes the higher original price', () => {
    const item = OrderTransformer.toCheckoutItemModel({
      item_id: '2',
      item_name: 'allocated',
      price: 10000,
      market_price: 12000,
      num: 2,
      discount_fee: 3000,
      total_fee: 17000,
    })

    expect(item.subtotalDisplay).toBe('¥170.00')
    expect(item.price).toBe(85)
    expect(item.marketPrice).toBe(120)
  })

  it('strikes the sale price when allocation is below it and market price is not higher', () => {
    const item = OrderTransformer.toCheckoutItemModel({
      item_id: '3',
      item_name: 'sale-original',
      price: 28900,
      market_price: 0,
      num: 1,
      discount_fee: 1000,
      total_fee: 27900,
    })

    expect(item.subtotalDisplay).toBe('¥279.00')
    expect(item.price).toBe(279)
    expect(item.marketPrice).toBe(289)
  })
})
