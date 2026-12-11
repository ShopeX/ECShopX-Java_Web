import { describe, expect, it } from 'vitest'
import { OrderTransformer } from '~/infrastructure/transformers/orderTransformer'

function apiOrder(overrides: Record<string, unknown> = {}) {
  return {
    order_id: '9001',
    order_status: 'NOTPAY',
    total_fee: 1000,
    item_infos: [],
    ...overrides,
  }
}

describe('OrderTransformer cancel eligibility (ECX-11636)', () => {
  it('follows can_apply_cancel=1 from the api', () => {
    expect(OrderTransformer.toOrderModel(apiOrder({ can_apply_cancel: 1 })).canCancel).toBe(true)
  })

  it('follows can_apply_cancel=0 even when the order status would allow cancelling', () => {
    expect(OrderTransformer.toOrderModel(apiOrder({ can_apply_cancel: 0 })).canCancel).toBe(false)
  })

  it('treats "0" string the same as 0', () => {
    expect(OrderTransformer.toOrderModel(apiOrder({ can_apply_cancel: '0' })).canCancel).toBe(false)
  })

  it('falls back to the status rule when the api omits can_apply_cancel', () => {
    expect(OrderTransformer.toOrderModel(apiOrder()).canCancel).toBe(true)
    expect(OrderTransformer.toOrderModel(apiOrder({ order_status: 'CANCEL' })).canCancel).toBe(
      false
    )
  })

  it('falls back to the tail-stage rule when the api omits can_apply_cancel', () => {
    const order = OrderTransformer.toOrderModel(
      apiOrder({
        presaleDetail: { is_presale: true, presale_type: 'deposit', progress: { current: 'tail' } },
      })
    )
    expect(order.canCancel).toBe(false)
  })

  it('never allows cancelling a partial delivery order', () => {
    expect(
      OrderTransformer.toOrderModel(
        apiOrder({ order_status: 'PAYED', delivery_status: 'PARTAIL', can_apply_cancel: 1 })
      ).canCancel
    ).toBe(false)
  })
})
