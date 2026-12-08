import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { OrderTransformer } from '~/infrastructure/transformers/orderTransformer'

const ordersComposableSource = readFileSync(
  path.resolve(process.cwd(), 'app/composables/useOrders.ts'),
  'utf8'
)

const ordersPageSource = readFileSync(
  path.resolve(process.cwd(), 'app/pages/account/orders/index.vue'),
  'utf8'
)

/** 真实详情响应片段：`/wxapp/order/5435595000171170`（全款预售，已取消） */
const fullPresaleCancelled = {
  order_id: '5435595000171170',
  order_status: 'CANCEL',
  order_status_des: 'CANCEL',
  order_status_msg: '已取消',
  order_class: 'normal',
  order_type: 'normal',
  pay_status: 'NOTPAY',
  total_fee: '100',
  is_presale: true,
  presale_type: 'full',
  presaleDetail: {
    order_id: 5435595000171170,
    is_presale: true,
    presale_type: 'full',
    pay_status: 'NOTPAY',
    order_status: 'CANCEL',
    nodes: [
      {
        node_type: 'full',
        amount: 100,
        point_fee: 0,
        deposit_fee: 0,
        pay_status: 'NOTPAY',
        pay_time: null,
        cash_payable: 100,
      },
    ],
    progress: { stages: ['full'], current: 'full' },
    tail_window: {},
  },
  items: [],
}

/** 定金预售待付定金（列表响应片段） */
const depositPresaleUnpaid = {
  order_id: '5435576000161095',
  order_status: 'NOTPAY',
  order_status_des: 'PRESALE_WAIT_DEPOSIT',
  order_status_msg: '待付定金',
  order_class: 'normal',
  order_type: 'normal',
  pay_status: 'NOTPAY',
  total_fee: 200,
  presaleDetail: {
    is_presale: true,
    presale_type: 'deposit',
    pay_status: 'NOTPAY',
    order_status: 'NOTPAY',
    nodes: [
      {
        node_type: 'deposit',
        amount: 100,
        cash_payable: 100,
        pay_status: 'NOTPAY',
        pay_time: null,
      },
      { node_type: 'tail', amount: 100, cash_payable: 100, pay_status: 'NOTPAY', pay_time: null },
    ],
    progress: { stages: ['deposit', 'tail'], current: 'deposit' },
    presale_payable_fee: 100,
  },
  items: [],
}

function withProgress(source: any, current: string, depositPayTime: number | null = null) {
  return {
    ...source,
    presaleDetail: {
      ...source.presaleDetail,
      progress: { stages: ['deposit', 'tail'], current },
      nodes: source.presaleDetail.nodes.map((node: any) =>
        node.node_type === 'deposit' ? { ...node, pay_time: depositPayTime } : node
      ),
    },
  }
}

describe('order list presale status', () => {
  it('disables the list pay button before the tail pay window starts', () => {
    // 与订单详情一致：待付尾款但未到 tail_start 时不可点
    expect(ordersPageSource).toMatch(/isPresaleTailPayLocked/)
    expect(ordersPageSource).toMatch(/function isPayLocked\(order: any\)/)
    expect(ordersPageSource).toMatch(/:disabled="isPayLocked\(order\)"/)
    expect(ordersPageSource).toMatch(/action === 'pay' && isPayLocked\(order\)/)
  })

  it('renders the cancelled status of a full presale order from order_status_msg', () => {
    const order = OrderTransformer.toOrderModel(fullPresaleCancelled)

    expect(order.presale.isPresaleOrder).toBe(true)
    expect(order.presale.presaleMode).toBe('full')
    expect(order.displayStatusBadge).toBe('已取消')
    expect(order.status).toBe('cancelled')
  })

  it('uses the order status message before the generic pending payment text', () => {
    expect(ordersComposableSource).toMatch(
      /if \(order\?\.presale\?\.isPresaleOrder\) \{[\s\S]*?order\?\.displayStatusBadge[\s\S]*?return presaleStatusText/
    )
    const presaleBranchIndex = ordersComposableSource.indexOf('order?.presale?.isPresaleOrder')
    const fallbackIndex = ordersComposableSource.indexOf('return getOrderStatusText(order.status)')
    expect(presaleBranchIndex).toBeGreaterThan(-1)
    expect(presaleBranchIndex).toBeLessThan(fallbackIndex)
  })
})

describe('order list presale payable amount', () => {
  it('shows the deposit amount of the current node for an unpaid deposit presale', () => {
    const order = OrderTransformer.toOrderModel(depositPresaleUnpaid)

    expect(order.isPresalePayableAmount).toBe(true)
    expect(order.payableNode).toBe('deposit')
    expect(order.payableAmount).toBe(1)
    expect(order.totalAmount).toBe(2)
  })

  it('shows the tail node amount once the deposit is paid', () => {
    const order = OrderTransformer.toOrderModel(
      withProgress(depositPresaleUnpaid, 'tail', 1763449464)
    )

    expect(order.isPresalePayableAmount).toBe(true)
    expect(order.payableNode).toBe('tail')
    expect(order.payableAmount).toBe(1)
    expect(order.presalePayIsTail).toBe(true)
    // 待付尾款阶段不允许取消订单，但可以支付尾款
    expect(order.canCancel).toBe(false)
    expect(order.canPay).toBe(true)
  })

  it('keeps the order total for full presale and non-presale orders', () => {
    const fullPresale = OrderTransformer.toOrderModel(withProgress(fullPresaleCancelled, 'full'))
    const normalOrder = OrderTransformer.toOrderModel({
      order_id: '1',
      order_status: 'NOTPAY',
      total_fee: 200,
      items: [],
    })

    for (const order of [fullPresale, normalOrder]) {
      expect(order.isPresalePayableAmount).toBe(false)
      expect(order.payableNode).toBe('')
      expect(order.payableAmount).toBe(order.totalAmount)
    }
  })
})
