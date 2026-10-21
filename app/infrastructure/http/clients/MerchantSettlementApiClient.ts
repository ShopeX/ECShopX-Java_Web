/**
 * 商家入驻 HTTP 客户端（Apifox ECX-JAVA / 目录 97847741）
 * 鉴权：商家入驻 JWT（sessionStorage），与站点会员 token 分离；请求 skipAuth 后手动带 Bearer
 */

import {
  clearMerchantSessionToken,
  getMerchantSessionToken,
  setMerchantSessionToken,
} from '~/utils/merchantAuth'
import type {
  IMerchantBaseSetting,
  IMerchantCategoryNode,
  IMerchantMainCategorySelection,
  IMerchantSettlementDetail,
  IMerchantSettlementForm,
  MerchantSettledType,
} from '~/types/api/merchant'
import { normalizeMerchantCategoryTree } from '~/utils/merchantMainCategory'

export interface IMerchantLoginBody {
  mobile: string
  vcode: string
}

export class MerchantSettlementApiClient {
  private $api: any

  private get http() {
    if (!this.$api) {
      const nuxtApp = useNuxtApp()
      this.$api = nuxtApp.$api
    }
    return this.$api
  }

  private merchantOptions(extra: Record<string, unknown> = {}) {
    const token = getMerchantSessionToken()
    const headers: Record<string, string> = {}
    if (token) headers.Authorization = `Bearer ${token}`
    return {
      skipAuth: true,
      useJson: true,
      headers,
      ...extra,
    }
  }

  private jsonOptions(extra: Record<string, unknown> = {}) {
    return {
      useJson: true,
      skipAuth: true,
      ...extra,
    }
  }

  async login(body: IMerchantLoginBody): Promise<void> {
    const res = await this.http('/wxapp/merchant/login', {
      method: 'POST',
      useJson: true,
      skipAuth: true,
      body,
    })
    const token =
      (res as any)?.token ??
      (res as any)?.data?.token ??
      (res as any)?.access_token ??
      (res as any)?.data?.access_token
    if (!token) {
      throw new Error('merchantSettlement.loginFailed')
    }
    setMerchantSessionToken(String(token))
  }

  logout() {
    clearMerchantSessionToken()
  }

  async getBaseSetting(): Promise<IMerchantBaseSetting> {
    const res = await this.http('/wxapp/merchant/basesetting', {
      method: 'GET',
      ...this.jsonOptions(),
    })
    return ((res as any)?.data ?? res ?? {}) as IMerchantBaseSetting
  }

  /**
   * 商户类目：管理分类树（Apifox 目录 97998144）
   * `is_main_category=true` + 平台 `distributor_id=0`；前端级联选 2/3 级
   */
  async getMerchantCategoryTree(): Promise<IMerchantCategoryNode[]> {
    const res = await this.http('/wxapp/goods/category', {
      method: 'GET',
      ...this.jsonOptions({
        skipDistributorId: true,
        query: {
          is_main_category: true,
          distributor_id: 0,
        },
      }),
    })
    const raw = (res as any)?.data ?? res
    return normalizeMerchantCategoryTree(raw)
  }

  async getSettlementStep(): Promise<number> {
    const res = await this.http('/wxapp/merchant/settlementapply/step', {
      method: 'GET',
      ...this.merchantOptions(),
    })
    const step = Number((res as any)?.data?.step ?? (res as any)?.step ?? 1)
    return Number.isFinite(step) ? step : 1
  }

  async getSettlementDetail(): Promise<IMerchantSettlementDetail | null> {
    const res = await this.http('/wxapp/merchant/settlementapply/detail', {
      method: 'GET',
      ...this.merchantOptions(),
    })
    const data = (res as any)?.data ?? res
    if (!data || typeof data !== 'object') return null
    return data as IMerchantSettlementDetail
  }

  async saveSettlementStep(step: 1 | 2 | 3, body: Record<string, unknown>): Promise<void> {
    await this.http(`/wxapp/merchant/settlementapply/${step}`, {
      method: 'POST',
      ...this.merchantOptions(),
      body,
    })
  }

  async getAuditStatus(): Promise<Record<string, unknown>> {
    const res = await this.http('/wxapp/merchant/settlementapply/auditstatus', {
      method: 'GET',
      ...this.merchantOptions(),
    })
    return ((res as any)?.data ?? res ?? {}) as Record<string, unknown>
  }

  buildStep1Body(
    settledType: MerchantSettledType,
    selection: IMerchantMainCategorySelection[]
  ) {
    return {
      settled_type: settledType,
      main_category_selection: selection.map((item) => ({
        category_id: item.category_id,
        level: item.level,
      })),
    }
  }

  buildStep2Body(form: {
    merchant_name: string
    social_credit_code_id: string
    registered_address: string
    legal_name: string
    legal_cert_id: string
    legal_mobile: string
    contact_name: string
    contact_mobile: string
  }) {
    const address = form.registered_address.trim()
    return {
      merchant_name: form.merchant_name.trim(),
      social_credit_code_id: form.social_credit_code_id.trim(),
      regions_id: '0',
      regions: address ? [address] : [],
      address,
      legal_name: form.legal_name.trim(),
      legal_cert_id: form.legal_cert_id.trim(),
      legal_mobile: form.legal_mobile.trim(),
      contact_name: form.contact_name.trim(),
      contact_mobile: form.contact_mobile.trim(),
    }
  }

  buildStep3Body(
    form: Pick<
      IMerchantSettlementForm,
      | 'license_url'
      | 'legal_certid_front_url'
      | 'legal_cert_id_back_url'
      | 'bank_card_front_url'
      | 'bank_account_type'
      | 'bank_name'
      | 'bank_account'
    >
  ) {
    return {
      license_url: form.license_url,
      legal_certid_front_url: form.legal_certid_front_url,
      legal_cert_id_back_url: form.legal_cert_id_back_url,
      bank_card_front_url: form.bank_card_front_url,
      bank_account_type: form.bank_account_type,
      bank_name: form.bank_name.trim(),
      bank_account: form.bank_account.trim(),
    }
  }
}

export const merchantSettlementApiClient = new MerchantSettlementApiClient()
