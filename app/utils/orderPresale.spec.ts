import { describe, expect, it } from 'vitest'
import {
  buildPresaleFlowSteps,
  checkoutPayableLabelKey,
  resolveOrderPaymentFeeFen,
  findPresaleNode,
  isPresaleDepositCheckout,
  isPresaleTailPayLocked,
  parseCheckoutPresale,
  parseOrderPresale,
  resolvePresalePayableCents,
  shouldShowTailPayWindow,
} from '~/utils/orderPresale'
import type { IOrderPresaleView } from '~/types/api/presale'
import type { IPresaleFlowLabels } from '~/utils/orderPresale'

describe('parseCheckoutPresale', () => {
  it('reads the presale fields of the calculate response directly', () => {
    const view = parseCheckoutPresale({
      is_presale: true,
      presale_type: 'deposit',
      presale_pay_node: 'deposit',
      presale_item_payable: 200,
      presale_deposit_fee: 100,
      presale_tail_fee: 100,
      presale_payable_fee: 99,
      presale_rule_content: '规则说明',
      presale_agreed_required: true,
    })

    expect(view.isPresaleCheckout).toBe(true)
    expect(view.presaleMode).toBe('deposit')
    expect(view.itemPayableCents).toBe(200)
    expect(view.depositPayableCents).toBe(100)
    expect(view.tailFeeCents).toBe(100)
    expect(view.cashPayableCents).toBe(99)
    expect(isPresaleDepositCheckout(view)).toBe(true)
    expect(resolvePresalePayableCents(view)).toBe(99)
  })

  it('uses only presale_payable_fee for payable cents including zero', () => {
    expect(
      resolvePresalePayableCents(
        parseCheckoutPresale({
          is_presale: true,
          presale_deposit_fee: 1000,
          presale_payable_fee: 0,
        })
      )
    ).toBe(0)
    expect(
      resolvePresalePayableCents(
        parseCheckoutPresale({ is_presale: true, presale_deposit_fee: 1000 })
      )
    ).toBeNull()
    expect(
      resolvePresalePayableCents(
        parseCheckoutPresale({
          is_presale: true,
          presale_pay_node: 'tail',
          presale_tail_fee: 2000,
          presale_payable_fee: 88,
        })
      )
    ).toBe(88)
  })

  it('ignores order responses without is_presale', () => {
    const view = parseCheckoutPresale({ presale_type: 'deposit' })

    expect(view.isPresaleCheckout).toBe(false)
    expect(resolvePresalePayableCents(view)).toBeNull()
  })

  it('labels the payable amount by presale mode and pay node', () => {
    const deposit = parseCheckoutPresale({ is_presale: true, presale_type: 'deposit' })
    const tail = parseCheckoutPresale({
      is_presale: true,
      presale_type: 'deposit',
      presale_pay_node: 'tail',
    })
    const full = parseCheckoutPresale({
      is_presale: true,
      presale_type: 'full',
      presale_pay_node: 'full',
    })
    const normal = parseCheckoutPresale({})

    expect(checkoutPayableLabelKey(deposit)).toBe('ecx10653.checkoutPayableDeposit')
    expect(checkoutPayableLabelKey(tail)).toBe('ecx10653.payableTail')
    expect(checkoutPayableLabelKey(full)).toBe('ecx10653.checkoutPayableAmount')
    expect(checkoutPayableLabelKey(normal)).toBe('ee3264ed.599b5a')
  })
})

describe('resolveOrderPaymentFeeFen', () => {
  it('uses pay_fee for deposit presale orders', () => {
    expect(
      resolveOrderPaymentFeeFen({
        is_presale: true,
        presale_type: 'deposit',
        pay_fee: 100,
        total_fee: 5000,
      })
    ).toBe(100)
  })

  it('uses total_fee for full presale and normal orders', () => {
    expect(
      resolveOrderPaymentFeeFen({
        is_presale: true,
        presale_type: 'full',
        pay_fee: 100,
        total_fee: 100,
      })
    ).toBe(100)
    expect(resolveOrderPaymentFeeFen({ total_fee: 8800 })).toBe(8800)
  })

  it('falls back to total_fee when deposit presale is missing pay_fee', () => {
    expect(
      resolveOrderPaymentFeeFen({
        is_presale: true,
        presale_type: 'deposit',
        total_fee: 200,
      })
    ).toBe(200)
  })

  it('keeps pay_fee = 0 as fully deducted instead of the order total', () => {
    expect(
      resolveOrderPaymentFeeFen({
        is_presale: true,
        presale_type: 'deposit',
        pay_fee: 0,
        total_fee: 200,
      })
    ).toBe(0)
  })
})

describe('isPresaleTailPayLocked', () => {
  const tailStage = (tailStart: number | null): IOrderPresaleView =>
    parseOrderPresale({
      presaleDetail: {
        is_presale: true,
        presale_type: 'deposit',
        nodes: [
          { node_type: 'deposit', amount: 100, cash_payable: 100, pay_time: 1763449464 },
          { node_type: 'tail', amount: 100, cash_payable: 100, pay_time: null },
        ],
        progress: { stages: ['deposit', 'tail'], current: 'tail' },
        ...(tailStart != null
          ? { tail_window: { tail_start: tailStart, tail_end: 1795881599 } }
          : {}),
      },
    })

  const tailStart = 1795276800 // 2026-11-22 00:00:00 +08

  it('locks the pay button before the tail window starts', () => {
    expect(isPresaleTailPayLocked(tailStage(tailStart), (tailStart - 3600) * 1000)).toBe(true)
  })

  it('unlocks the pay button once the tail window starts', () => {
    expect(isPresaleTailPayLocked(tailStage(tailStart), tailStart * 1000)).toBe(false)
    expect(isPresaleTailPayLocked(tailStage(tailStart), (tailStart + 60) * 1000)).toBe(false)
  })

  it('does not lock the deposit stage or orders without a tail window', () => {
    const depositStage = parseOrderPresale({
      presaleDetail: {
        is_presale: true,
        presale_type: 'deposit',
        nodes: [{ node_type: 'deposit', amount: 100, cash_payable: 100, pay_time: null }],
        progress: { stages: ['deposit', 'tail'], current: 'deposit' },
        tail_window: { tail_start: tailStart, tail_end: 1795881599 },
      },
    })

    expect(isPresaleTailPayLocked(depositStage, (tailStart - 3600) * 1000)).toBe(false)
    expect(isPresaleTailPayLocked(tailStage(null), 0)).toBe(false)
    expect(isPresaleTailPayLocked(null, 0)).toBe(false)
  })
})

describe('shouldShowTailPayWindow', () => {
  const presaleWithWindow = (current: string): IOrderPresaleView =>
    parseOrderPresale({
      presaleDetail: {
        is_presale: true,
        presale_type: 'deposit',
        nodes: [
          { node_type: 'deposit', amount: 100, cash_payable: 100, pay_time: null },
          { node_type: 'tail', amount: 100, cash_payable: 100, pay_time: null },
        ],
        progress: { stages: ['deposit', 'tail'], current },
        tail_window: { tail_start: 1795276800, tail_end: 1795881599 },
      },
    })

  it('hides the tail pay window while waiting for the deposit', () => {
    expect(shouldShowTailPayWindow(presaleWithWindow('deposit'), 'pending_payment')).toBe(false)
  })

  it('shows the tail pay window while waiting for the tail', () => {
    expect(shouldShowTailPayWindow(presaleWithWindow('tail'), 'pending_payment')).toBe(true)
  })

  it('hides the tail pay window once payment is done', () => {
    for (const status of ['pending_shipment', 'shipped', 'completed', 'cancelled']) {
      expect(shouldShowTailPayWindow(presaleWithWindow('delivery_or_ziti'), status)).toBe(false)
    }
    expect(shouldShowTailPayWindow(null, 'pending_payment')).toBe(false)
  })
})

describe('parseOrderPresale', () => {
  it('reads presaleDetail as-is', () => {
    const view = parseOrderPresale({
      order_status: 'NOTPAY',
      presaleDetail: {
        is_presale: true,
        presale_type: 'deposit',
        nodes: [
          { node_type: 'deposit', amount: 100, cash_payable: 100, pay_status: 'NOTPAY', pay_time: null },
          { node_type: 'tail', amount: 100, cash_payable: 100, pay_status: 'NOTPAY', pay_time: null },
        ],
        progress: { stages: ['deposit', 'tail'], current: 'deposit' },
        tail_window: { tail_start: 1795276800, tail_end: 1795881599 },
      },
    })

    expect(view.isPresaleOrder).toBe(true)
    expect(view.presaleMode).toBe('deposit')
    expect(view.payNode).toBe('deposit')
    expect(view.nodes).toEqual([
      { type: 'deposit', amountCents: 100, paid: false },
      { type: 'tail', amountCents: 100, paid: false },
    ])
    expect(view.tailWindowStart).toBe(1795276800)
    expect(view.tailWindowEnd).toBe(1795881599)
  })

  it('uses cash_payable instead of amount for node payable cents', () => {
    const view = parseOrderPresale({
      presaleDetail: {
        is_presale: true,
        presale_type: 'deposit',
        progress: { current: 'tail' },
        nodes: [
          { node_type: 'deposit', amount: 100, cash_payable: 0, pay_time: 1 },
          { node_type: 'tail', amount: 200, cash_payable: 150 },
        ],
      },
    })

    expect(findPresaleNode(view, 'deposit')?.amountCents).toBe(0)
    expect(findPresaleNode(view, 'tail')?.amountCents).toBe(150)
  })

  it('reads whether the deposit is refundable', () => {
    const refundable = parseOrderPresale({
      presaleDetail: { is_presale: true, presale_type: 'deposit', deposit_refundable: true },
    })
    const notRefundable = parseOrderPresale({
      presaleDetail: { is_presale: true, presale_type: 'deposit' },
    })

    expect(refundable.depositRefundable).toBe(true)
    // 快照缺字段时按不可退处理，与 Api 侧默认值一致
    expect(notRefundable.depositRefundable).toBe(false)
  })

  it('treats a node with pay_time as paid', () => {
    const view = parseOrderPresale({
      presaleDetail: {
        is_presale: true,
        presale_type: 'deposit',
        nodes: [{ node_type: 'deposit', amount: 100, cash_payable: 100, pay_time: 1763449464 }],
        progress: { stages: ['deposit', 'tail'], current: 'tail' },
      },
    })

    expect(findPresaleNode(view, 'deposit')?.paid).toBe(true)
    expect(findPresaleNode(view, 'tail')).toBeNull()
    expect(view.payNode).toBe('tail')
  })

  it('treats pay_status PAYED as paid when pay_time is missing', () => {
    const view = parseOrderPresale({
      presaleDetail: {
        is_presale: true,
        presale_type: 'deposit',
        nodes: [
          { node_type: 'deposit', amount: 100, cash_payable: 100, pay_status: 'PAYED', pay_time: null },
          { node_type: 'tail', amount: 100, cash_payable: 100, pay_status: 'NOTPAY', pay_time: null },
        ],
        progress: { stages: ['deposit', 'tail'], current: 'tail' },
      },
    })

    expect(findPresaleNode(view, 'deposit')?.paid).toBe(true)
    expect(findPresaleNode(view, 'tail')?.paid).toBe(false)
  })

  it('returns an empty view without presaleDetail', () => {
    const view = parseOrderPresale({ order_status: 'NOTPAY', is_presale: true })

    expect(view.isPresaleOrder).toBe(false)
    expect(view.nodes).toEqual([])
    expect(findPresaleNode(view, 'deposit')).toBeNull()
  })
})

describe('buildPresaleFlowSteps', () => {
  const labels: IPresaleFlowLabels = {
    deposit: '付定金',
    balance: '付尾款',
    ship: '发货',
    paid: (amount: string) => `已付 ${amount}`,
    shipped: '已发货',
    pendingShipment: '待发货',
  }

  const depositPresale = (current: string, depositPayTime: number | null): IOrderPresaleView =>
    parseOrderPresale({
      presaleDetail: {
        is_presale: true,
        presale_type: 'deposit',
        nodes: [
          { node_type: 'deposit', amount: 8900, cash_payable: 8900, pay_time: depositPayTime },
          { node_type: 'tail', amount: 20000, cash_payable: 20000, pay_time: null },
        ],
        progress: { stages: ['deposit', 'tail'], current },
      },
    })

  it('only highlights the deposit node while waiting for the deposit', () => {
    const steps = buildPresaleFlowSteps(depositPresale('deposit', null), 'pending_payment', labels)

    expect(steps.map((step) => step.status)).toEqual(['active', 'pending', 'pending'])
    expect(steps.map((step) => step.desc)).toEqual([undefined, undefined, undefined])
  })

  it('shows the paid deposit while the tail is still unpaid', () => {
    const steps = buildPresaleFlowSteps(
      depositPresale('tail', 1763449464),
      'pending_payment',
      labels
    )

    expect(steps[0]).toEqual({ title: '付定金', desc: '已付 ¥89.00', status: 'done' })
    expect(steps[1]).toEqual({ title: '付尾款', desc: undefined, status: 'active' })
    expect(steps[2]).toEqual({ title: '发货', desc: undefined, status: 'pending' })
  })

  it('shows the shipment node once it is the current node', () => {
    const steps = buildPresaleFlowSteps(
      depositPresale('delivery_or_ziti', 1763449464),
      'pending_shipment',
      labels
    )

    const [depositStep, tailStep, shipStep] = steps

    expect(depositStep?.desc).toBe('已付 ¥89.00')
    expect(depositStep?.status).toBe('done')
    // nodes 未回 pay_time 时，待发货状态说明尾款已支付
    expect(tailStep?.desc).toBe('已付 ¥200.00')
    expect(tailStep?.status).toBe('done')
    expect(shipStep).toEqual({ title: '发货', desc: '待发货', status: 'active' })
  })

  it('marks every node as finished for a received order', () => {
    const steps = buildPresaleFlowSteps(
      depositPresale('delivery_or_ziti', 1763449464),
      'shipped',
      labels
    )

    expect(steps.map((step) => step.status)).toEqual(['done', 'done', 'done'])
    expect(steps.map((step) => step.desc)).toEqual(['已付 ¥89.00', '已付 ¥200.00', '已发货'])
  })

  it('ignores full presale and non-presale orders', () => {
    const fullPresale = parseOrderPresale({
      presaleDetail: { is_presale: true, presale_type: 'full', nodes: [] },
    })

    expect(buildPresaleFlowSteps(fullPresale, 'pending_shipment', labels)).toEqual([])
    expect(buildPresaleFlowSteps(null, 'pending_shipment', labels)).toEqual([])
  })
})
