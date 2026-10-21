export type MerchantSettledType = 'enterprise' | 'soletrader'

export interface IMerchantBaseSetting {
  display_on_pc?: string
  settled_type?: MerchantSettledType[]
  content?: string
}

export interface IMerchantSettlementForm {
  settled_type: MerchantSettledType | ''
  /** 商户类目（管理分类 id，多选；类目接口未对接前仅本地展示） */
  merchant_category_ids: string[]
  /** As-Is 分步保存仍可能需要 merchant_type_id，联调前暂用占位 */
  merchant_type_id: number | null
  merchant_name: string
  social_credit_code_id: string
  address: string
  legal_name: string
  legal_cert_id: string
  legal_mobile: string
  contact_name: string
  contact_mobile: string
  license_url: string
  legal_certid_front_url: string
  legal_cert_id_back_url: string
  bank_card_front_url: string
}

export interface IMerchantSettlementDetail {
  id?: number
  merchant_type_id?: number
  merchant_type_name?: string
  settled_type?: string
  merchant_name?: string
  address?: string
  legal_name?: string
  legal_mobile?: string
  license_url?: string
  audit_status?: string
  [key: string]: unknown
}
