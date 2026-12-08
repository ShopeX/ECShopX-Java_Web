import { describe, expect, it } from 'vitest'
import {
  extractItemPresale,
  formatPresaleDateTime,
  formatPresaleRange,
  formatPresaleShipDate,
  mapPresaleMarketingTag,
  prependPresaleMarketingTag,
  resolveListProductStock,
  resolvePresaleDepositFeeForSku,
  resolvePresaleStockForSku,
  resolveProductPresaleView,
} from '~/utils/productPresale'

const samplePresale = {
  is_presale: true,
  presale_type: 'deposit',
  presale_deposit_fee: 100,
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

  it('uses presale.presale_deposit_fee for single-spec items', () => {
    const fee = resolvePresaleDepositFeeForSku({ nospec: 1 }, 'default', samplePresale)
    expect(fee).toBe(100)
  })

  it('uses sku presale_deposit_fee for multi-spec items', () => {
    const fee = resolvePresaleDepositFeeForSku(
      {
        nospec: 0,
        spec_items: [
          { custom_spec_id: '1', presale_deposit_fee: 80 },
          { custom_spec_id: '2', presale_deposit_fee: 120 },
        ],
      },
      '2',
      samplePresale
    )
    expect(fee).toBe(120)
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
  })

  it('builds presale view deposit from matched sku presale_deposit_fee', () => {
    const view = resolveProductPresaleView(
      {
        nospec: 0,
        spec_items: [
          { custom_spec_id: '1', presale_deposit_fee: 50 },
          { custom_spec_id: '2', presale_deposit_fee: 90 },
        ],
        presale: samplePresale,
      },
      '1',
      1_000
    )
    expect(view.depositAmountCents).toBe(50)
    expect(view.deliveryText).toBeTruthy()
    expect(view.showDepositNonRefundableNote).toBe(false)
  })

  it('shows deposit non-refundable note when deposit_refundable is falsey', () => {
    for (const value of [false, 0, '0'] as const) {
      const view = resolveProductPresaleView(
        {
          nospec: 1,
          presale: { ...samplePresale, deposit_refundable: value },
        },
        'default',
        1_000
      )
      expect(view.depositRefundable).toBe(false)
      expect(view.showDepositNonRefundableNote).toBe(true)
    }
  })

  it('keeps deposit refundable by default for full or missing flags', () => {
    expect(
      resolveProductPresaleView(
        { nospec: 1, presale: { ...samplePresale, deposit_refundable: undefined } },
        'default',
        1_000
      ).showDepositNonRefundableNote
    ).toBe(false)
    expect(
      resolveProductPresaleView(
        {
          nospec: 1,
          presale: { ...samplePresale, presale_type: 'full', deposit_refundable: false },
        },
        'default',
        1_000
      ).showDepositNonRefundableNote
    ).toBe(false)
  })

  it('returns inactive view for normal goods', () => {
    expect(resolveProductPresaleView({ item_id: '1', type: '1' }, 'default').isPresale).toBe(
      false
    )
  })

  it('formats ship date with year month day', () => {
    const ms = Date.parse('2025-11-22T12:00:00+08:00')
    expect(formatPresaleShipDate(ms, 'zh-CN')).toBe('2025/11/22')
  })

  it('formats presale datetime with year and seconds', () => {
    const ms = Date.parse('2025-11-22T00:00:00+08:00')
    expect(formatPresaleDateTime(ms, 'zh-CN')).toBe('2025/11/22 00:00:00')
    expect(formatPresaleRange(ms, Date.parse('2025-11-28T23:59:59+08:00'), 'zh-CN')).toBe(
      '2025/11/22 00:00:00 ～ 2025/11/28 23:59:59'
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

  it('maps presale marketing tag from flat calculate item fields', () => {
    expect(
      mapPresaleMarketingTag({ is_presale: true, presale_type: 'deposit' })?.textKey
    ).toBe('ecx10653.tagDeposit')
  })

  it('maps presale marketing tag from presale object', () => {
    expect(
      mapPresaleMarketingTag({ presale: { ...samplePresale, presale_type: 'deposit' } })?.textKey
    ).toBe('ecx10653.tagDeposit')
    expect(
      mapPresaleMarketingTag({ presale: { ...samplePresale, presale_type: 'full' } })?.textKey
    ).toBe('ecx10653.tagFull')
    expect(mapPresaleMarketingTag({ presale: { ...samplePresale, is_presale: false } })).toBeNull()
  })

  it('renders presale tag as solid (black bg, white text, no border)', () => {
    expect(
      mapPresaleMarketingTag({ presale: { ...samplePresale, presale_type: 'deposit' } })?.variant
    ).toBe('solid')
    expect(
      mapPresaleMarketingTag({ presale: { ...samplePresale, presale_type: 'full' } })?.variant
    ).toBe('solid')
  })

  it('resolveListProductStock reads presale_stock_total for presale list items', () => {
    expect(
      resolveListProductStock({
        store: 100,
        presale: { is_presale: true, presale_stock_total: 3 },
      })
    ).toBe(3)
    expect(resolveListProductStock({ store: 10 })).toBe(10)
    expect(
      resolveListProductStock({
        store: 100,
        is_presale: true,
        presale_type: 'full',
        presale: { is_presale: true },
      })
    ).toBe(0)
  })

  it('prepends presale tag before promotion tags', () => {
    const merged = prependPresaleMarketingTag(
      [{ type: 'full_minus', text: '满减', variant: 'outline' }],
      { presale: samplePresale }
    )
    expect(merged[0]?.type).toBe('presale_deposit')
    expect(merged[1]?.type).toBe('full_minus')
  })
})