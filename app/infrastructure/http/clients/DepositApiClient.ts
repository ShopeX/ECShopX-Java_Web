/**
 * 会员储值相关 HTTP 客户端
 *
 * 职责：封装储值余额、面额、协议、流水与充值下单等 HTTP 请求
 */

/** 储值余额信息（deposit 单位：分） */
export interface IDepositInfoItem {
  company_id?: string
  user_id?: string
  deposit?: string | number
  /** 本月已消费（分），字段名后端可能多种 */
  month_consume?: string | number
  month_spent?: string | number
  consume_amount?: string | number
  monthConsume?: string | number
  /** 储值总开关 */
  enabled?: boolean | string | number
  is_open?: boolean | string | number
  deposit_enabled?: boolean | string | number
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
    list?: IRechargeRuleItem[]
    total_count?: number | string
  }
  list?: IRechargeRuleItem[]
  total_count?: number | string
}

export interface IRechargeRequest {
  total_fee: number
  detail?: string
  pay_type: string
  /** 选中面额规则 ID（有则必传） */
  recharge_rule_id?: string | number
}

export type DepositOutinType = 'income' | 'outcome'

export interface IGetDepositListParams {
  outin_type: DepositOutinType
  page?: number
  pageSize?: number
}

export interface IDepositListItem {
  depositTradeId?: string | number
  detail?: string
  tradeType?: string
  /** processing | pending | success | failed 等 */
  status?: string
  money?: string | number
  timeStart?: string | number
  recharge_method_label?: string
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

  /** 获取会员充值协议 */
  async getRechargeAgreement(): Promise<{ data?: { content?: string }; content?: string }> {
    return this.http('/wxapp/deposit/recharge/agreement', {
      method: 'GET',
    })
  }

  /**
   * 储值流水列表
   * GET /deposit/list
   * outin_type: income=充值记录，outcome=消费记录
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

  /** 创建充值单，支付过程复用现有 payment 页面 */
  async rechargeNew(
    body: IRechargeRequest
  ): Promise<{ data?: Record<string, any> } & Record<string, any>> {
    return this.http('/wxapp/deposit/recharge_new', {
      method: 'POST',
      body,
    })
  }
}

export const depositApiClient = new DepositApiClient()
