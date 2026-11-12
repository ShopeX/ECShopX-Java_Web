import { describe, expect, it } from 'vitest'
import {
  extractItemPresale,
  resolvePresaleStockForSku,
  resolveProductPresaleView,
} from '~/utils/productPresale'

const samplePresale = {
  enabled: true,
  is_presale: true,
  presale_type: 'deposit',
  deposit_amount: 100,
  deposit_refundable: true,
  deposit_start: 0,
  deposit_end: 9_999_999_999,
  tail_start: 1795276800,
  tail_end: 1795881599,
  ship_date: 1795363199,
  ship_rule: 'specified_date',
  end_status: 'running',
  presale_stock: 8,
}

describe('productPresale', () => {
  it('reads presale object only', () => {
    expect(extractItemPresale({ item_id: '1' })).toBeNull()
    expect(extractItemPresale({ presale: samplePresale })?.presale_type).toBe('deposit')
  })

  it('uses presale.presale_stock for single-spec items', () => {
    const stock = resolvePresaleStockForSku({ nospec: 1 }, 'default', samplePresale)
    expect(stock).toBe(8)
  })

  it('uses sku presale_stock for multi-spec items', () => {
    const stock = resolvePresaleStockForSku(
      {
        nospec: 0,
        spec_items: [
          { custom_spec_id: '1', presale_stock: 3 },
          { custom_spec_id: '2', presale_stock: 0 },
        ],
      },
      '1',
      samplePresale
    )
    expect(stock).toBe(3)
  })

  it('builds presale view with api field names', () => {
    const view = resolveProductPresaleView(
      { presale: samplePresale, nospec: 1 },
      'default',
      1_000
    )
    expect(view.isPresale).toBe(true)
    expect(view.mode).toBe('deposit')
    expect(view.depositAmountCents).toBe(100)
    expect(view.presaleStock).toBe(8)
    expect(view.deliveryText).toBeTruthy()
  })

  it('returns inactive view for normal goods', () => {
    expect(resolveProductPresaleView({ item_id: '1', type: '1' }, 'default').isPresale).toBe(
      false
    )
  })

  it('does not treat presale object as active when is_presale is false', () => {
    const view = resolveProductPresaleView(
      {
        presale: { ...samplePresale, is_presale: false },
        nospec: 1,
      },
      'default',
      1_000
    )
    expect(view.isPresale).toBe(false)
  })
})
