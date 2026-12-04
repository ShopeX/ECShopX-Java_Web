import type {
  ICheckoutPresaleView,
  IOrderPresaleView,
  IPresaleFlowStep,
  IPresaleNodeView,
  PresaleMode,
} from '~/types/api/presale'
import { formatMoneyYuan } from '~/utils/currencyFormat'

function readCents(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isFinite(num) ? Math.max(0, Math.round(num)) : null
}

/** tail_window 里的秒级时间戳 */
function readSeconds(value: unknown): number | null {
  const num = Number(value)
  return Number.isFinite(num) && num > 0 ? num : null
}

function readMode(value: unknown): PresaleMode {
  return String(value) === 'full' ? 'full' : 'deposit'
}

/**
 * 结算（算价 / 运费）响应上的预售字段：`presale_*` 平铺在响应顶层
 */
export function parseCheckoutPresale(orderRes: unknown): ICheckoutPresaleView {
  const empty: ICheckoutPresaleView = {
    isPresaleCheckout: false,
    presaleMode: 'deposit',
    payNode: 'deposit',
    depositPayableCents: null,
    itemPayableCents: null,
    tailFeeCents: null,
    cashPayableCents: null,
    ruleContent: '',
    presaleAgreedRequired: false,
  }

  const raw = orderRes as Record<string, unknown> | null
  if (!raw || raw.is_presale !== true) return empty

  return {
    isPresaleCheckout: true,
    presaleMode: readMode(raw.presale_type),
    payNode: String(raw.presale_pay_node || 'deposit'),
    depositPayableCents: readCents(raw.presale_deposit_fee),
    itemPayableCents: readCents(raw.presale_item_payable),
    tailFeeCents: readCents(raw.presale_tail_fee),
    cashPayableCents: readCents(raw.presale_payable_fee),
    ruleContent: String(raw.presale_rule_content ?? '').trim(),
    presaleAgreedRequired: raw.presale_agreed_required !== false,
  }
}

/**
 * 订单列表 / 详情上的预售快照：只读 `presaleDetail`
 * （详情接口把它放在 data.presaleDetail，useOrderDetail 已提到 orderInfo 上）
 */
export function parseOrderPresale(orderRes: unknown): IOrderPresaleView {
  const empty: IOrderPresaleView = {
    isPresaleOrder: false,
    presaleMode: 'deposit',
    payNode: '',
    nodes: [],
    tailWindowStart: null,
    tailWindowEnd: null,
    depositRefundable: false,
  }

  const raw = orderRes as Record<string, unknown> | null
  const detail = raw?.presaleDetail as Record<string, unknown> | undefined
  if (detail?.is_presale !== true) return empty

  const progress = detail.progress as Record<string, unknown> | undefined
  const tailWindow = detail.tail_window as Record<string, unknown> | undefined
  const nodes = Array.isArray(detail.nodes) ? detail.nodes : []

  return {
    isPresaleOrder: true,
    presaleMode: readMode(detail.presale_type),
    payNode: String(progress?.current ?? ''),
    // 快照缺字段时按不可退处理，与 Api 侧 OrderPresaleSnapshotSupport 默认值一致
    depositRefundable: detail.deposit_refundable === true,
    nodes: nodes.map((node: any): IPresaleNodeView => ({
      type: String(node?.node_type ?? ''),
      amountCents: readCents(node?.amount) ?? 0,
      // presaleDetail.nodes 未回 pay_time 时，pay_status = PAYED 也算已支付
      paid:
        node?.pay_time != null ||
        String(node?.pay_status ?? '')
          .trim()
          .toUpperCase() === 'PAYED',
    })),
    tailWindowStart: readSeconds(tailWindow?.tail_start),
    tailWindowEnd: readSeconds(tailWindow?.tail_end),
  }
}

/** 取某个支付节点（deposit / tail / full）；节点不存在返回 null */
export function findPresaleNode(
  view: IOrderPresaleView | null | undefined,
  type: string
): IPresaleNodeView | null {
  return view?.nodes.find((node) => node.type === type) ?? null
}

/**
 * 尾款支付时间只在「待付尾款」阶段展示：
 * 待付定金阶段不预告尾款时间，支付完成/发货后也不再展示。
 */
export function shouldShowTailPayWindow(
  presale: IOrderPresaleView | null | undefined,
  orderStatus: string
): boolean {
  if (!presale?.isPresaleOrder || presale.tailWindowStart == null) return false
  return presale.payNode === 'tail' && String(orderStatus ?? '') === 'pending_payment'
}

/**
 * 定金预售尾款：未到 `tail_window.tail_start` 时不允许支付，按钮置灰。
 * 无尾款窗口信息时不阻塞（交给后端校验）。
 */
export function isPresaleTailPayLocked(
  presale: IOrderPresaleView | null | undefined,
  nowMs: number
): boolean {
  if (!presale?.isPresaleOrder || presale.payNode !== 'tail') return false
  if (presale.tailWindowStart == null) return false
  return Number(nowMs) < presale.tailWindowStart * 1000
}

/** 定金预售流程条文案（已翻译） */
export interface IPresaleFlowLabels {
  /** 付定金 */
  deposit: string
  /** 付尾款 */
  balance: string
  /** 发货 */
  ship: string
  /** 已到达节点：已付 ¥xx */
  paid: (amountYuan: string) => string
  /** 发货节点已完成：已发货 */
  shipped: string
  /** 发货节点进行中：待发货 */
  pendingShipment: string
}

/** 待发货及之后：定金与尾款节点必然都已结束 */
const PRESALE_PAID_STATUSES = ['pending_shipment', 'shipped', 'completed']

/**
 * 定金预售流程条：付定金 → 付尾款 → 发货。
 * 每个已到达的节点都要带状态说明（已付 ¥xx / 待发货 / 已发货），
 * 否则待发货、待收货阶段流程条只剩标题，看不出进行到哪一步。
 */
export function buildPresaleFlowSteps(
  presale: IOrderPresaleView | null | undefined,
  orderStatus: string,
  labels: IPresaleFlowLabels
): IPresaleFlowStep[] {
  if (!presale?.isPresaleOrder || presale.presaleMode !== 'deposit') return []

  const status = String(orderStatus || '')
  const shipped = status === 'shipped' || status === 'completed'
  const payNodesFinished = PRESALE_PAID_STATUSES.includes(status)

  const depositNode = findPresaleNode(presale, 'deposit')
  const tailNode = findPresaleNode(presale, 'tail')
  // presaleDetail.nodes 未回 pay_time 时，按支付进度与订单状态兜底
  const depositPaid = Boolean(depositNode?.paid) || presale.payNode === 'tail' || payNodesFinished
  const tailPaid = Boolean(tailNode?.paid) || payNodesFinished

  const stepStatus = (paid: boolean, nodeType: string): IPresaleFlowStep['status'] =>
    paid ? 'done' : presale.payNode === nodeType ? 'active' : 'pending'
  const paidDesc = (node: IPresaleNodeView | null, paid: boolean) =>
    paid && node && node.amountCents > 0
      ? labels.paid(formatMoneyYuan(node.amountCents / 100))
      : undefined

  const shipStatus: IPresaleFlowStep['status'] = shipped
    ? 'done'
    : status === 'pending_shipment'
      ? 'active'
      : 'pending'

  return [
    {
      title: labels.deposit,
      desc: paidDesc(depositNode, depositPaid),
      status: stepStatus(depositPaid, 'deposit'),
    },
    {
      title: labels.balance,
      desc: paidDesc(tailNode, tailPaid),
      status: stepStatus(tailPaid, 'tail'),
    },
    {
      title: labels.ship,
      desc:
        shipStatus === 'done'
          ? labels.shipped
          : shipStatus === 'active'
            ? labels.pendingShipment
            : undefined,
      status: shipStatus,
    },
  ]
}

export function isPresaleDepositCheckout(view: ICheckoutPresaleView): boolean {
  return view.isPresaleCheckout && view.presaleMode === 'deposit' && view.payNode !== 'tail'
}

/**
 * 结算底部「应付」文案：与小程序一致，按预售方式 + 支付节点判断
 * - 定金预售：应付定金；尾款节点（`presale_pay_node` = tail）为应付尾款
 * - 全款预售只有一个支付节点，沿用应付金额
 * - 非预售仍为「合计」
 */
export function checkoutPayableLabelKey(view: ICheckoutPresaleView): string {
  if (!view.isPresaleCheckout) return 'ee3264ed.599b5a'
  if (view.presaleMode === 'full') return 'ecx10653.checkoutPayableAmount'
  return view.payNode === 'tail' ? 'ecx10653.payableTail' : 'ecx10653.checkoutPayableDeposit'
}

/**
 * 本次应付现金（分）：`presale_payable_fee` 仅在 >0 时返回，
 * 其余交给支付节点（定金 / 尾款），都为空时由 total_fee 兜底
 */
export function resolvePresalePayableCents(view: ICheckoutPresaleView): number | null {
  if (!view.isPresaleCheckout) return null
  if ((view.cashPayableCents ?? 0) > 0) return view.cashPayableCents
  if (view.payNode === 'tail') return view.tailFeeCents
  return view.depositPayableCents
}

/**
 * 支付应付金额（分）：定金预售用 order_new 的 pay_fee，全款 / 普通单用 total_fee。
 */
export function resolveOrderPaymentFeeFen(
  order: Record<string, unknown> | null | undefined
): number {
  if (!order) return 0

  if (order.is_presale === true && String(order.presale_type ?? '').toLowerCase() === 'deposit') {
    const payFee = Number(order.pay_fee)
    if (Number.isFinite(payFee)) return payFee
  }

  const totalFee = Number(order.total_fee ?? order.total_amount)
  return Number.isFinite(totalFee) ? totalFee : 0
}
