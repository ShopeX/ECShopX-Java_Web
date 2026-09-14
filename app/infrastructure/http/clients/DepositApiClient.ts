/**
 * 会员储值相关 HTTP 客户端
 *
 * 职责：封装储值余额查询等 HTTP 请求
 */

/** 储值余额信息（deposit 单位：分） */
export interface IDepositInfoItem {
  company_id?: string
  user_id?: string
  deposit?: string | number
  [key: string]: any
}

/** 获取储值余额 - 200 响应（HTTP 插件可能已解包一层 data） */
export interface IGetDepositInfoResponse {
  data?: IDepositInfoItem
  company_id?: string
  user_id?: string
  deposit?: string | number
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
   * 获取会员储值余额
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
