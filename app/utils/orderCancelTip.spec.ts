import { describe, expect, it } from 'vitest'
import { resolveCancelTipKey } from '~/utils/orderCancelTip'

const DEPOSIT_TIP = 'ecx10653.cancelTipDepositRefundable'
const FULL_REFUND_TIP = 'ecx10653.cancelTipFullRefund'
const TAIL_ONLY_TIP = 'ecx10653.cancelTipTailOnly'

function input(overrides: Record<string, unknown> = {}) {
  return {
    isPresale: true,
    presaleMode: 'deposit',
    payNode: 'deposit',
    depositRefundable: true,
    orderStatus: 'pending_payment',
    ...overrides,
  }
}

describe('resolveCancelTipKey', () => {
  it('returns no tip for ordinary orders', () => {
    expect(resolveCancelTipKey(input({ isPresale: false }))).toBeNull()
  })

  it('returns no tip for full prepayment presale orders', () => {
    expect(
      resolveCancelTipKey(input({ presaleMode: 'full', payNode: 'full', depositRefundable: false }))
    ).toBeNull()
    expect(
      resolveCancelTipKey(
        input({
          presaleMode: 'full',
          payNode: 'delivery_or_ziti',
          depositRefundable: false,
          orderStatus: 'pending_shipment',
        })
      )
    ).toBeNull()
  })

  it('explains the deposit refund while paying the deposit', () => {
    expect(resolveCancelTipKey(input({ payNode: 'deposit' }))).toBe(DEPOSIT_TIP)
  })

  it('explains the deposit refund inside the tail window when refundable', () => {
    expect(resolveCancelTipKey(input({ payNode: 'tail', depositRefundable: true }))).toBe(
      DEPOSIT_TIP
    )
  })

  it('shows no tip inside the tail window when the deposit is not refundable', () => {
    expect(resolveCancelTipKey(input({ payNode: 'tail', depositRefundable: false }))).toBeNull()
  })

  it('explains a full refund before shipment when the deposit is refundable', () => {
    expect(
      resolveCancelTipKey(
        input({
          payNode: 'delivery_or_ziti',
          depositRefundable: true,
          orderStatus: 'pending_shipment',
        })
      )
    ).toBe(FULL_REFUND_TIP)
  })

  it('warns that only the tail amount is refundable before shipment', () => {
    expect(
      resolveCancelTipKey(
        input({
          payNode: 'delivery_or_ziti',
          depositRefundable: false,
          orderStatus: 'pending_shipment',
        })
      )
    ).toBe(TAIL_ONLY_TIP)
  })

  it('shows no tip once the order left the cancellation window', () => {
    for (const orderStatus of ['shipped', 'completed', 'cancelled']) {
      expect(resolveCancelTipKey(input({ payNode: 'delivery_or_ziti', orderStatus }))).toBeNull()
    }
  })
})
