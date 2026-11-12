/**
 * 商品预售（ECX-10653）— 列表/详情商品体上的 `presale` 对象
 */

export type PresaleMode = 'deposit' | 'full'

/** 支付窗口阶段（商详按钮态） */
export type PresalePayPhase = 'not_started' | 'active' | 'ended'

/** 接口 `presale` 字段（与 Api 契约一致） */
export interface IItemPresaleApi {
  /** 后台预售活动开关，不用于前端判断是否展示预售 */
  enabled?: boolean
  /** 当前商品/快照是否处于预售（用户端以此为准） */
  is_presale?: boolean | number | string
  /** deposit 定金预售 / full 全款预售 */
  presale_type?: PresaleMode | string
  /** 定金方式，如 amount（固定金额） */
  deposit_mode?: string
  /**
   * 定金金额，单位：分
   * 仅 deposit_mode=amount 时有效；须 >0 且小于全 SKU 最低售价（由 Api 校验）
   */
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
  rule_content?: string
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
