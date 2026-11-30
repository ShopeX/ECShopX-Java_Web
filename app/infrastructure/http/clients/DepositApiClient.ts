/**
 * 会员储值相关 HTTP 客户端
 *
 * 契约以 ECX-JAVA VshopAPI（moduleId=8517237）为准：
 * `/api/v1/h5app/wxapp/deposit/*`
 */

/** 储值余额信息（deposit 单位：分） */
export interface IDepositInfoItem {
  company_id?: string
  user_id?: string
  deposit?: string | number
  deposit_yuan?: string
  month_consume_yuan?: string
  /** 本月已消费（分），字段名后端可能多种 */
  month_consume?: string | number
  month_spent?: string | number
  consume_amount?: string | number
  monthConsume?: string | number
  /** 储值总开关 */
  enabled?: boolean | string | number
  is_open?: boolean | string | number
  deposit_enabled?: boolean | string | number
  description_content?: string
  [key: string]: any
}

/** 获取储值余额 - 200 响应（HTTP 插件可能已解包一层 data） */
export interface IGetDepositInfoResponse {
  data?: IDepositInfoItem
  company_id?: string
  user_id?: string
  deposit?: string | number
  month_consume?: string | number
  month_spent?: string | number
  consume_amount?: string | number
  enabled?: boolean | string | number
  is_open?: boolean | string | number
  deposit_enabled?: boolean | string | number
  [key: string]: any
}

export interface IRechargeRuleItem {
  id?: string | number
  money?: string | number
  ruleType?: string
  ruleData?: string | number
  rule_type?: string
  rule_data?: string | number
  [key: string]: any
}

export interface IGetRechargeRulesResponse {
  data?: {
    enabled?: boolean
    list?: IRechargeRuleItem[]
    total_count?: number | string
  }
  enabled?: boolean
  list?: IRechargeRuleItem[]
  total_count?: number | string
}

export interface IRechargeRequest {
  total_fee: number
  detail?: string
  pay_type: string
  /** 面额规则 ID（必填，须与 total_fee 对应） */
  recharge_rule_id: string | number
  distributor_id?: string | number
  shop_id?: string | number
}

export type DepositOutinType = 'income' | 'outcome' | 'recharge'

export type DepositApplyStatus =
  | 'none'
  | 'pending'
  | 'refunding'
  | 'refunded'
  | 'rejected'
  | 'failed'
  | 'cancelled'

export interface IGetDepositListParams {
  outin_type: DepositOutinType
  page?: number
  pageSize?: number
}

export interface IDepositListItem {
  depositTradeId?: string | number
  flow_id?: string
  detail?: string
  tradeType?: string
  trade_type?: string
  type?: 'recharge' | 'gift' | string
  /** processing | pending | success | failed 等 */
  status?: string
  money?: string | number
  amount_yuan?: string
  timeStart?: string | number
  time_start?: string | number
  time?: string
  recharged_at?: string
  recharge_method_label?: string
  batch_no?: string
  parent_trade_id?: string | null
  /** 可退本金（分） */
  refundable?: number
  /** 已消费（分） */
  consumed?: number
  /** 已退/退余额扣减（分） */
  refunded?: number
  /** 预估赠送扣回（分，本金行） */
  gift_clawback?: number
  can_apply?: boolean
  apply_id?: string | null
  apply_status?: DepositApplyStatus | string
  reject_reason?: string | null
  [key: string]: any
}

export interface IGetDepositListResponse {
  data?: {
    list?: IDepositListItem[]
    total_count?: number | string
  }
  list?: IDepositListItem[]
  total_count?: number | string
}

export interface IDepositConsumeOrderItem {
  order_id?: string
  order_status?: string
  title?: string
  total_fee_yuan?: string
  item_num?: number
  pay_time?: string
  [key: string]: any
}

export interface IGetDepositConsumeOrdersResponse {
  data?: {
    list?: IDepositConsumeOrderItem[]
    total_count?: number | string
  }
  list?: IDepositConsumeOrderItem[]
  total_count?: number | string
}

export interface IDepositRefundApplyResult {
  apply_id?: string
  apply_status?: DepositApplyStatus | string
  apply_principal?: number
  gift_clawback?: number
  [key: string]: any
}

export interface IDepositPayEligibilityResult {
  eligible?: boolean
  message?: string
  [key: string]: any
}

export class DepositApiClient {
  private $api: any

  constructor() {}

  private get http() {
    if (!this.$api) {
      const nuxtApp = useNuxtApp()
      this.$api = nuxtApp.$api
    }
    return this.$api
  }

  /**
   * 获取会员储值余额概览（含本月已消费等）
   * GET /deposit/info
   */
  async getDepositInfo(): Promise<IGetDepositInfoResponse> {
    return this.http('/wxapp/deposit/info', {
      method: 'GET',
    })
  }

  /** 获取会员充值面额规则 */
  async getRechargeRuleList(page = 1, pageSize = 20): Promise<IGetRechargeRulesResponse> {
    return this.http('/wxapp/deposit/rechargerules', {
      method: 'GET',
      query: { page, pageSize },
    })
  }

  /**
   * 获取充值协议与会员储值说明
   * data.content / data.protocol_content = 协议；data.description_content = 说明
   */
  async getRechargeAgreement(): Promise<{
    data?: {
      company_id?: string
      content?: string
      protocol_content?: string
      description_content?: string
    }
    content?: string
    protocol_content?: string
    description_content?: string
  }> {
    return this.http('/wxapp/deposit/recharge/agreement', {
      method: 'GET',
    })
  }

  /**
   * 储值流水列表
   * GET /deposit/list
   * outin_type: income/recharge=充值记录，outcome=旧消费流水
   */
  async getDepositList(params: IGetDepositListParams): Promise<IGetDepositListResponse> {
    return this.http('/wxapp/deposit/list', {
      method: 'GET',
      query: {
        outin_type: params.outin_type,
        page: params.page ?? 1,
        pageSize: params.pageSize ?? 20,
      },
    })
  }

  /**
   * 余额支付订单记录（F-032）
   * GET /deposit/consume/orders
   */
  async getConsumeOrders(
    page = 1,
    pageSize = 20
  ): Promise<IGetDepositConsumeOrdersResponse> {
    return this.http('/wxapp/deposit/consume/orders', {
      method: 'GET',
      query: { page, pageSize },
    })
  }

  /**
   * 储值支付适用范围（结算/支付前）
   * GET /deposit/pay-eligibility?distributor_id=
   */
  async getPayEligibility(
    distributorId: string | number = 0
  ): Promise<{ data?: IDepositPayEligibilityResult } & IDepositPayEligibilityResult> {
    return this.http('/wxapp/deposit/pay-eligibility', {
      method: 'GET',
      query: { distributor_id: Number(distributorId) || 0 },
    })
  }

  /** 创建充值单，支付过程复用现有 payment 页面 */
  async rechargeNew(
    body: IRechargeRequest
  ): Promise<{ data?: Record<string, any> } & Record<string, any>> {
    return this.http('/wxapp/deposit/recharge_new', {
      method: 'POST',
      body,
    })
  }

  /**
   * 提交充值本金退款申请（F-042）
   * POST /deposit/refund-applies
   */
  async createRefundApply(
    rechargeTradeId: string
  ): Promise<{ data?: IDepositRefundApplyResult } & IDepositRefundApplyResult> {
    return this.http('/wxapp/deposit/refund-applies', {
      method: 'POST',
      body: { recharge_trade_id: rechargeTradeId },
    })
  }

  /**
   * 撤销退款申请（仅 pending）
   * POST /deposit/refund-applies/{apply_id}/cancel
   */
  async cancelRefundApply(
    applyId: string
  ): Promise<{ data?: IDepositRefundApplyResult } & IDepositRefundApplyResult> {
    return this.http(`/wxapp/deposit/refund-applies/${encodeURIComponent(applyId)}/cancel`, {
      method: 'POST',
    })
  }
}

export const depositApiClient = new DepositApiClient()
