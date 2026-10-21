import { merchantSettlementApiClient } from '~/infrastructure/http/clients/MerchantSettlementApiClient'
import { getMerchantSessionToken } from '~/utils/merchantAuth'
import type {
  IMerchantBaseSetting,
  IMerchantSettlementForm,
  MerchantSettledType,
} from '~/types/api/merchant'

const defaultForm = (): IMerchantSettlementForm => ({
  settled_type: '',
  merchant_category_ids: [],
  merchant_type_id: null,
  merchant_name: '',
  social_credit_code_id: '',
  address: '',
  legal_name: '',
  legal_cert_id: '',
  legal_mobile: '',
  contact_name: '',
  contact_mobile: '',
  license_url: '',
  legal_certid_front_url: '',
  legal_cert_id_back_url: '',
  bank_card_front_url: '',
})

export function useMerchantSettlement() {
  const { t } = useI18n()
  const toast = useToastMessage()

  const loading = ref(false)
  const submitting = ref(false)
  const uiStep = ref<1 | 2 | 3>(1)
  const baseSetting = ref<IMerchantBaseSetting | null>(null)
  const form = ref<IMerchantSettlementForm>(defaultForm())
  const auditResult = ref<Record<string, unknown> | null>(null)
  const submitted = ref(false)

  const loginMobile = ref('')
  const loginVcode = ref('')
  const merchantLoggedIn = ref(false)

  const isMerchantLoggedIn = computed(() => merchantLoggedIn.value)

  function syncMerchantLoggedIn() {
    merchantLoggedIn.value = Boolean(getMerchantSessionToken())
  }

  const settledTypeOptions = computed(() => {
    const allowed = baseSetting.value?.settled_type ?? ['enterprise', 'soletrader']
    const labels: Record<MerchantSettledType, string> = {
      enterprise: t('merchantSettlement.settledEnterprise'),
      soletrader: t('merchantSettlement.settledSoletrader'),
    }
    return allowed.map((value) => ({
      value,
      label: labels[value as MerchantSettledType] ?? value,
    }))
  })

  function applyDetailToForm(detail: Record<string, unknown>) {
    if (detail.settled_type) form.value.settled_type = String(detail.settled_type) as MerchantSettledType
    if (detail.merchant_type_id != null) {
      form.value.merchant_type_id = Number(detail.merchant_type_id)
    }
    if (detail.merchant_name) form.value.merchant_name = String(detail.merchant_name)
    if (detail.address) form.value.address = String(detail.address)
    if (detail.legal_name) form.value.legal_name = String(detail.legal_name)
    if (detail.legal_mobile) form.value.legal_mobile = String(detail.legal_mobile)
    if (detail.license_url) form.value.license_url = String(detail.license_url)
    const contactName = detail.contact_name
    const contactMobile = detail.contact_mobile
    if (contactName) form.value.contact_name = String(contactName)
    if (contactMobile) form.value.contact_mobile = String(contactMobile)
  }

  async function bootstrap() {
    loading.value = true
    syncMerchantLoggedIn()
    try {
      baseSetting.value = await merchantSettlementApiClient.getBaseSetting()
      if (!getMerchantSessionToken()) return
      const detail = await merchantSettlementApiClient.getSettlementDetail()
      if (detail) applyDetailToForm(detail as Record<string, unknown>)
    } catch (e: any) {
      toast.show(e?.message || t('merchantSettlement.loadFailed'))
    } finally {
      loading.value = false
    }
  }

  async function login() {
    if (!loginMobile.value.trim() || !loginVcode.value.trim()) {
      toast.show(t('merchantSettlement.loginRequired'))
      return false
    }
    loading.value = true
    try {
      await merchantSettlementApiClient.login({
        mobile: loginMobile.value.trim(),
        vcode: loginVcode.value.trim(),
      })
      syncMerchantLoggedIn()
      await bootstrap()
      return true
    } catch (e: any) {
      const key = e?.message
      toast.show(key && key.startsWith('merchantSettlement.') ? t(key) : e?.message || t('merchantSettlement.loginFailed'))
      return false
    } finally {
      loading.value = false
    }
  }

  function logout() {
    merchantSettlementApiClient.logout()
    syncMerchantLoggedIn()
    form.value = defaultForm()
    uiStep.value = 1
    submitted.value = false
    auditResult.value = null
  }

  function resolveMerchantTypeId(): number {
    if (form.value.merchant_type_id && form.value.merchant_type_id > 0) {
      return form.value.merchant_type_id
    }
    const first = form.value.merchant_category_ids[0]
    const parsed = Number(first)
    if (Number.isFinite(parsed) && parsed > 0) return parsed
    return 1
  }

  function validateStep1(): boolean {
    if (!form.value.settled_type) {
      toast.show(t('merchantSettlement.settledTypeRequired'))
      return false
    }
    return true
  }

  function validateStep2(): boolean {
    const f = form.value
    if (!f.merchant_name.trim()) {
      toast.show(t('merchantSettlement.merchantNameRequired'))
      return false
    }
    if (f.social_credit_code_id.trim().length !== 18) {
      toast.show(t('merchantSettlement.socialCreditInvalid'))
      return false
    }
    if (!f.address.trim()) {
      toast.show(t('merchantSettlement.addressRequired'))
      return false
    }
    if (!f.legal_name.trim() || f.legal_cert_id.trim().length !== 18 || !f.legal_mobile.trim()) {
      toast.show(t('merchantSettlement.legalRequired'))
      return false
    }
    if (!f.contact_name.trim() || !f.contact_mobile.trim()) {
      toast.show(t('merchantSettlement.contactRequired'))
      return false
    }
    if (!f.license_url || !f.legal_certid_front_url || !f.legal_cert_id_back_url) {
      toast.show(t('merchantSettlement.licenseRequired'))
      return false
    }
    return true
  }

  function goNext() {
    if (uiStep.value === 1) {
      if (!validateStep1()) return
      uiStep.value = 2
      return
    }
    if (uiStep.value === 2) {
      if (!validateStep2()) return
      uiStep.value = 3
    }
  }

  function goBack() {
    if (uiStep.value > 1) uiStep.value -= 1
  }

  async function submitApplication() {
    if (!validateStep1() || !validateStep2()) {
      uiStep.value = validateStep1() ? 2 : 1
      return
    }
    submitting.value = true
    try {
      const settled = form.value.settled_type as MerchantSettledType
      await merchantSettlementApiClient.saveSettlementStep(
        1,
        merchantSettlementApiClient.buildStep1Body(settled, resolveMerchantTypeId())
      )
      await merchantSettlementApiClient.saveSettlementStep(
        2,
        merchantSettlementApiClient.buildStep2Body(form.value)
      )
      await merchantSettlementApiClient.saveSettlementStep(
        3,
        merchantSettlementApiClient.buildStep3Body(form.value)
      )
      auditResult.value = await merchantSettlementApiClient.getAuditStatus()
      submitted.value = true
      toast.show(t('merchantSettlement.submitSuccess'))
    } catch (e: any) {
      toast.show(e?.message || t('merchantSettlement.submitFailed'))
    } finally {
      submitting.value = false
    }
  }

  return {
    loading,
    submitting,
    uiStep,
    baseSetting,
    form,
    auditResult,
    submitted,
    loginMobile,
    loginVcode,
    isMerchantLoggedIn,
    settledTypeOptions,
    bootstrap,
    login,
    logout,
    goNext,
    goBack,
    submitApplication,
  }
}
