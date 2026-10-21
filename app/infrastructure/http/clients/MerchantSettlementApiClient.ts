/**
 * 商家入驻 HTTP 客户端（Apifox ECX-JAVA / 目录 97847741）
 * 鉴权：走站点会员 token（页面由 auth 中间件保证已登录）
 */

import type {
  IMerchantBaseSetting,
  IMerchantCategoryOption,
  IMerchantSettlementDetail,
  IMerchantSettlementForm,
  MerchantSettledType,
} from '~/types/api/merchant'

export class MerchantSettlementApiClient {
  private $api: any

  private get http() {
    if (!this.$api) {
      const nuxtApp = useNuxtApp()
      this.$api = nuxtApp.$api
    }
    return this.$api
  }

  private jsonOptions(extra: Record<string, unknown> = {}) {
    return {
      useJson: true,
      ...extra,
    }
  }

  async getBaseSetting(): Promise<IMerchantBaseSetting> {
    const res = await this.http('/wxapp/merchant/basesetting', {
      method: 'GET',
      ...this.jsonOptions(),
    })
    return ((res as any)?.data ?? res ?? {}) as IMerchantBaseSetting
  }

  /** 商户类目列表，用于第一步下拉 */
  async getMerchantCategoryList(): Promise<IMerchantCategoryOption[]> {
    const res = await this.http('/wxapp/merchant/type/list', {
      method: 'GET',
      ...this.jsonOptions(),
    })
    const raw: any = (res as any)?.data ?? res
    const list: any[] = Array.isArray(raw) ? raw : Array.isArray(raw?.list) ? raw.list : []
    return list
      .map((item) => ({
        id: Number(item?.id ?? item?.type_id ?? item?.merchant_type_id ?? 0),
        name: String(item?.name ?? item?.type_name ?? item?.merchant_type_name ?? ''),
      }))
      .filter((item) => item.id > 0 && item.name)
  }

  async getSettlementStep(): Promise<number> {
    const res = await this.http('/wxapp/merchant/settlementapply/step', {
      method: 'GET',
      ...this.jsonOptions(),
    })
    const step = Number((res as any)?.data?.step ?? (res as any)?.step ?? 1)
    return Number.isFinite(step) ? step : 1
  }

  async getSettlementDetail(): Promise<IMerchantSettlementDetail | null> {
    const res = await this.http('/wxapp/merchant/settlementapply/detail', {
      method: 'GET',
      ...this.jsonOptions(),
    })
    const data = (res as any)?.data ?? res
    if (!data || typeof data !== 'object') return null
    return data as IMerchantSettlementDetail
  }

  async saveSettlementStep(step: 1 | 2 | 3, body: Record<string, unknown>): Promise<void> {
    await this.http(`/wxapp/merchant/settlementapply/${step}`, {
      method: 'POST',
      ...this.jsonOptions(),
      body,
    })
  }

  async getAuditStatus(): Promise<Record<string, unknown>> {
    const res = await this.http('/wxapp/merchant/settlementapply/auditstatus', {
      method: 'GET',
      ...this.jsonOptions(),
    })
    return ((res as any)?.data ?? res ?? {}) as Record<string, unknown>
  }

  buildStep1Body(settledType: MerchantSettledType, merchantTypeId: number) {
    return {
      settled_type: settledType,
      merchant_type_id: merchantTypeId,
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
