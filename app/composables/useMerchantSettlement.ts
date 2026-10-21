import { merchantSettlementApiClient } from '~/infrastructure/http/clients/MerchantSettlementApiClient'
import { getMerchantSessionToken } from '~/utils/merchantAuth'
import {
  formatSelectedCategoryLabels,
  toggleLevel2Selection,
  toggleLevel3Selection,
} from '~/utils/merchantMainCategory'
import type {
  IMerchantBaseSetting,
  IMerchantCategoryNode,
  IMerchantSettlementForm,
  MerchantAccountType,
  MerchantSettledType,
} from '~/types/api/merchant'

const MERCHANT_SMS_TYPE = 'merchant_login'

const defaultForm = (): IMerchantSettlementForm => ({
  settled_type: '',
  main_category_selection: [],
  merchant_name: '',
  social_credit_code_id: '',
  registered_address: '',
  legal_name: '',
  legal_cert_id: '',
  legal_mobile: '',
  contact_name: '',
  contact_mobile: '',
  agreement_accepted: false,
  license_url: '',
  legal_certid_front_url: '',
  legal_cert_id_back_url: '',
  bank_card_front_url: '',
  bank_account_type: '',
  bank_name: '',
  bank_account: '',
})

export type MerchantUiStep = 1 | 2 | 3

export function useMerchantSettlement() {
  const { t } = useI18n()
  const toast = useToastMessage()
  const {
    captcha,
    captchaLoading,
    getCaptcha,
    refreshCaptcha,
    error: captchaError,
    clearError: clearCaptchaError,
  } = useAuth()
  const {
    countdown,
    isSending,
    canSend,
    sendCode: sendSmsCode,
    error: smsError,
    clearError: clearSmsError,
  } = useSmsCode()

  const loading = ref(false)
  const submitting = ref(false)
  const uiStep = ref<MerchantUiStep>(1)
  const baseSetting = ref<IMerchantBaseSetting | null>(null)
  const categoryTree = ref<IMerchantCategoryNode[]>([])
  const categoryNameFallback = ref<string[]>([])
  const form = ref<IMerchantSettlementForm>(defaultForm())
  const auditResult = ref<Record<string, unknown> | null>(null)
  const submitted = ref(false)
  const confirmVisible = ref(false)
  const agreementVisible = ref(false)

  const selectedCategoryLabel = computed(() =>
    formatSelectedCategoryLabels(
      form.value.main_category_selection,
      categoryTree.value,
      categoryNameFallback.value
    )
  )

  const loginMobile = ref('')
  const loginCaptcha = ref('')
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
      value: value as MerchantSettledType,
      label: labels[value as MerchantSettledType] ?? value,
    }))
  })

  const accountTypeOptions = computed(() => [
    { value: 'public' as MerchantAccountType, label: t('merchantSettlement.accountTypePublic') },
    { value: 'private' as MerchantAccountType, label: t('merchantSettlement.accountTypePrivate') },
  ])

  /** 结算银行下拉选项：后端提供银行列表接口后可替换为接口数据 */
  const bankOptions = [
    '招商银行',
    '中国工商银行',
    '中国建设银行',
    '中国农业银行',
    '中国银行',
    '交通银行',
    '上海浦东发展银行',
    '中信银行',
    '中国民生银行',
    '兴业银行',
    '中国光大银行',
    '平安银行',
    '华夏银行',
    '广发银行',
    '中国邮政储蓄银行',
  ]

  function applyDetailToForm(detail: Record<string, unknown>) {
    const text = (value: unknown) => (value == null ? '' : String(value))
    if (detail.settled_type)
      form.value.settled_type = text(detail.settled_type) as MerchantSettledType
    const selection = detail.main_category_selection
    if (Array.isArray(selection)) {
      form.value.main_category_selection = selection
        .map((item) => {
          if (!item || typeof item !== 'object') return null
          const row = item as Record<string, unknown>
          const categoryId = Number(row.category_id)
          const level = Number(row.level)
          if (!Number.isFinite(categoryId) || categoryId <= 0) return null
          if (level !== 2 && level !== 3) return null
          return {
            category_id: categoryId,
            level: level as 2 | 3,
            name: row.name != null ? String(row.name) : undefined,
          }
        })
        .filter(Boolean) as IMerchantSettlementForm['main_category_selection']
    }
    if (Array.isArray(detail.main_category_names)) {
      categoryNameFallback.value = detail.main_category_names.map((name) => String(name || ''))
    }
    form.value.merchant_name = text(detail.merchant_name) || form.value.merchant_name
    form.value.social_credit_code_id =
      text(detail.social_credit_code_id) || form.value.social_credit_code_id
    form.value.registered_address =
      text(detail.license_registered_address) ||
      text(detail.address) ||
      form.value.registered_address
    form.value.legal_name =
      text(detail.license_legal_representative) ||
      text(detail.legal_name) ||
      form.value.legal_name
    form.value.legal_cert_id = text(detail.legal_cert_id) || form.value.legal_cert_id
    form.value.legal_mobile = text(detail.legal_mobile) || form.value.legal_mobile
    form.value.contact_name = text(detail.contact_name) || form.value.contact_name
    form.value.contact_mobile = text(detail.contact_mobile) || form.value.contact_mobile
    form.value.license_url = text(detail.license_url) || form.value.license_url
    form.value.legal_certid_front_url =
      text(detail.legal_certid_front_url) || form.value.legal_certid_front_url
    form.value.legal_cert_id_back_url =
      text(detail.legal_cert_id_back_url) || form.value.legal_cert_id_back_url
    form.value.bank_card_front_url =
      text(detail.bank_card_front_url) || form.value.bank_card_front_url
    form.value.bank_account_type =
      (text(detail.bank_account_type || detail.bank_acct_type) as MerchantAccountType) ||
      form.value.bank_account_type
    form.value.bank_name = text(detail.bank_name) || form.value.bank_name
    form.value.bank_account =
      text(detail.bank_account) || text(detail.card_id_mask) || form.value.bank_account
  }

  function toggleLevel2(node: IMerchantCategoryNode) {
    form.value.main_category_selection = toggleLevel2Selection(
      form.value.main_category_selection,
      node
    )
  }

  function toggleLevel3(node: IMerchantCategoryNode) {
    form.value.main_category_selection = toggleLevel3Selection(
      form.value.main_category_selection,
      node
    )
  }

  async function loadCategories() {
    try {
      categoryTree.value = await merchantSettlementApiClient.getMerchantCategoryTree()
    } catch {
      categoryTree.value = []
    }
  }

  async function refreshMerchantCaptcha() {
    loginCaptcha.value = ''
    await refreshCaptcha(MERCHANT_SMS_TYPE, 'member')
  }

  async function bootstrap() {
    loading.value = true
    syncMerchantLoggedIn()
    uiStep.value = 1
    try {
      baseSetting.value = await merchantSettlementApiClient.getBaseSetting()
      if (!getMerchantSessionToken()) {
        await getCaptcha(MERCHANT_SMS_TYPE, 'member')
        return
      }
      await loadCategories()
      const detail = await merchantSettlementApiClient.getSettlementDetail()
      if (detail) applyDetailToForm(detail as Record<string, unknown>)
      const step = await merchantSettlementApiClient.getSettlementStep()
      if (step >= 1 && step <= 3) {
        uiStep.value = Math.min(step, 3) as MerchantUiStep
      }
    } catch (e: any) {
      toast.show(e?.message || t('merchantSettlement.loadFailed'))
    } finally {
      loading.value = false
    }
  }

  async function sendLoginCode() {
    clearSmsError()
    clearCaptchaError()
    const mobile = loginMobile.value.trim()
    if (!mobile) {
      toast.show(t('merchantSettlement.mobilePlaceholder'))
      return false
    }
    if (!/^1[3-9]\d{9}$/.test(mobile)) {
      toast.show(t('merchantSettlement.mobileInvalid'))
      return false
    }
    if (!captcha.value) {
      const ok = await getCaptcha(MERCHANT_SMS_TYPE, 'member')
      if (!ok) {
        toast.show(captchaError.value || t('merchantSettlement.captchaFailed'))
        return false
      }
    }
    if (!loginCaptcha.value.trim()) {
      toast.show(t('merchantSettlement.captchaRequired'))
      return false
    }
    const success = await sendSmsCode(
      mobile,
      loginCaptcha.value.trim(),
      captcha.value?.imageToken || '',
      MERCHANT_SMS_TYPE
    )
    if (!success) {
      toast.show(smsError.value || t('merchantSettlement.sendCodeFailed'))
      await refreshMerchantCaptcha()
      return false
    }
    toast.show(t('merchantSettlement.sendCodeSuccess'))
    return true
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
      toast.show(
        key && key.startsWith('merchantSettlement.')
          ? t(key)
          : e?.message || t('merchantSettlement.loginFailed')
      )
      return false
    } finally {
      loading.value = false
    }
  }

  function logout() {
    merchantSettlementApiClient.logout()
    syncMerchantLoggedIn()
    form.value = defaultForm()
    categoryTree.value = []
    categoryNameFallback.value = []
    uiStep.value = 1
    submitted.value = false
    auditResult.value = null
    loginVcode.value = ''
    loginCaptcha.value = ''
    void getCaptcha(MERCHANT_SMS_TYPE, 'member')
  }

  function validateStep1(): boolean {
    if (!form.value.main_category_selection.length) {
      toast.show(t('merchantSettlement.categoryRequired'))
      return false
    }
    if (!form.value.settled_type) {
      toast.show(t('merchantSettlement.settledTypeRequired'))
      return false
    }
    if (!form.value.agreement_accepted) {
      toast.show(t('merchantSettlement.agreementRequired'))
      return false
    }
    return true
  }

  function validateStep2(): boolean {
    const f = form.value
    if (!f.merchant_name.trim()) {
      toast.show(t('merchantSettlement.companyNameRequired'))
      return false
    }
    if (f.social_credit_code_id.trim().length !== 18) {
      toast.show(t('merchantSettlement.socialCreditInvalid'))
      return false
    }
    if (!f.registered_address.trim()) {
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
    if (!f.license_url) {
      toast.show(t('merchantSettlement.licenseRequired'))
      return false
    }
    if (!f.legal_certid_front_url || !f.legal_cert_id_back_url) {
      toast.show(t('merchantSettlement.idCardRequired'))
      return false
    }
    if (
      !f.bank_card_front_url ||
      !f.bank_account_type ||
      !f.bank_name.trim() ||
      !f.bank_account.trim()
    ) {
      toast.show(t('merchantSettlement.bankRequired'))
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
    if (uiStep.value > 1) uiStep.value = (uiStep.value - 1) as MerchantUiStep
  }

  /** 预览页点击「提交审核」：先校验，再弹二次确认 */
  function requestSubmit() {
    if (!validateStep1()) {
      uiStep.value = 1
      return
    }
    if (!validateStep2()) {
      uiStep.value = 2
      return
    }
    confirmVisible.value = true
  }

  async function submitApplication() {
    if (!validateStep1() || !validateStep2()) {
      uiStep.value = validateStep1() ? 2 : 1
      confirmVisible.value = false
      return
    }
    submitting.value = true
    try {
      const settled = form.value.settled_type as MerchantSettledType
      await merchantSettlementApiClient.saveSettlementStep(
        1,
        merchantSettlementApiClient.buildStep1Body(settled, form.value.main_category_selection)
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
      confirmVisible.value = false
    }
  }

  return {
    loading,
    submitting,
    uiStep,
    baseSetting,
    categoryTree,
    selectedCategoryLabel,
    form,
    auditResult,
    submitted,
    confirmVisible,
    agreementVisible,
    loginMobile,
    loginCaptcha,
    loginVcode,
    isMerchantLoggedIn,
    captcha,
    captchaLoading,
    countdown,
    isSending,
    canSend,
    settledTypeOptions,
    accountTypeOptions,
    bankOptions,
    bootstrap,
    refreshMerchantCaptcha,
    sendLoginCode,
    login,
    logout,
    toggleLevel2,
    toggleLevel3,
    goNext,
    goBack,
    requestSubmit,
    submitApplication,
  }
}
