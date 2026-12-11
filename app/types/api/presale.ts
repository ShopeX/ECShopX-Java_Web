/**
 * 商品预售（ECX-10653）— 列表/详情商品体上的 `presale` 对象
 */

export type PresaleMode = 'deposit' | 'full'

/** 支付窗口阶段（商详按钮态） */
export type PresalePayPhase = 'not_started' | 'active' | 'ended'

/** 接口 `presale` 字段（与 Api 契约一致） */
export interface IItemPresaleApi {
  /** 当前商品/快照是否处于预售（用户端以此为准） */
  is_presale?: boolean | number | string
  /** deposit 定金预售 / full 全款预售 */
  presale_type?: PresaleMode | string
  type?: string
  /** 定金方式，如 amount（固定金额） */
  deposit_mode?: string
  /**
   * 单规格商品定金金额，单位：分（定金预售）
   * 多规格见 spec_items[].presale_deposit_fee
   */
  presale_deposit_fee?: number | string
  /** @deprecated 请使用 presale_deposit_fee */
  deposit_amount?: number | string
  deposit_refundable?: boolean
  /** 定金/全款支付开始、结束（Unix 秒或毫秒） */
  deposit_start?: number | string
  deposit_end?: number | string
  /** 尾款支付窗口 */
  tail_start?: number | string
  tail_end?: number | string
  ship_date?: number | string
  ship_rule?: string
  end_status?: string
  end_action?: string
  limit_enabled?: boolean
  special_user_only?: boolean
  grade_ids?: Array<string | number>
  /** 单规格商品的预售库存；多规格在 spec_items[].presale_stock */
  presale_stock?: number | string
  /** 列表/挂件：预售可售总量（多规格汇总）；列表侧库存以此为准 */
  presale_stock_total?: number | string
  rule_content?: string
  refund_rule?: string
  [key: string]: unknown
}

/** 商详 UI 使用的预售视图模型 */
export interface IProductPresaleView {
  isPresale: boolean
  mode: PresaleMode
  payPhase: PresalePayPhase
  depositAmountCents: number
  presaleStock: number | null
  payStartAt: number | null
  payEndAt: number | null
  balanceStartAt: number | null
  balanceEndAt: number | null
  deliveryText: string
  ruleContent: string
  depositRefundable: boolean
  showDepositNonRefundableNote: boolean
}

export type PresalePayNode = 'deposit' | 'tail' | 'full' | string

export interface ICheckoutPresaleView {
  isPresaleCheckout: boolean
  presaleMode: PresaleMode
  payNode: PresalePayNode
  /** 定金应付（分） */
  depositPayableCents: number | null
  /** 商品应付，已扣营销优惠（分） */
  itemPayableCents: number | null
  /** 尾款金额（分） */
  tailFeeCents: number | null
  /** 本次应付现金 `presale_payable_fee`（分）；可为 0 */
  cashPayableCents: number | null
  ruleContent: string
  presaleAgreedRequired: boolean
}

export interface IPresaleFlowStep {
  title: string
  desc?: string
  status: 'done' | 'active' | 'pending'
}

/** presaleDetail.nodes[]：单个支付节点快照 */
export interface IPresaleNodeView {
  /** nodes[].node_type：deposit / tail / full */
  type: string
  /** nodes[].cash_payable（分），节点本次应付现金 */
  amountCents: number
  /** nodes[].pay_time 有值即已支付 */
  paid: boolean
}

export interface IOrderPresaleView {
  /** presaleDetail.is_presale */
  isPresaleOrder: boolean
  /** presaleDetail.presale_type */
  presaleMode: PresaleMode
  /** presaleDetail.progress.current */
  payNode: string
  /** presaleDetail.nodes */
  nodes: IPresaleNodeView[]
  /** presaleDetail.deposit_refundable：定金可退（缺省按不可退） */
  depositRefundable: boolean
  /** presaleDetail.tail_window.tail_start（秒） */
  tailWindowStart: number | null
  /** presaleDetail.tail_window.tail_end（秒） */
  tailWindowEnd: number | null
}