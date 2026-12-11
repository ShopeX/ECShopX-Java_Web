/**
 * 支付页 Composable
 *
 * 职责：
 * - 加载支付方式列表、订单信息
 * - 去支付：获取支付码并展示
 * - 轮询支付结果，成功/失败态与重试/返回
 *
 * 接口对接以 .f2e-ai/requirements/20260309-ECX-8078/api-notes.md 为准。
 */

import QRCode from 'qrcode'
import { ref, computed, watch, onMounted, onUnmounted, onActivated } from 'vue'
import { paymentApiClient, depositApiClient, orderApiClient } from '~/infrastructure/http/clients'
import { extractOrderDistributorId } from '~/utils/extractOrderDistributorId'
import { resolveDistributorId } from '~/utils/resolveDistributorId'

export { extractOrderDistributorId } from '~/utils/extractOrderDistributorId'
import type { IPaymentMethodItem } from '~/infrastructure/http/clients/PaymentApiClient'
import type { IFrontendCommonSetting } from '~/types/api/common'
import {
  applyCurrencyFromSetting,
  formatMoneyYuan,
  formatOrderAmountDisplay,
} from '~/utils/currencyFormat'
import { resolveOrderPaymentFeeFen } from '~/utils/orderPresale'

/** 支付方式项在页面中的展示形态（code/name 兼容模板） */
export type PaymentMethodView = IPaymentMethodItem & { code: string; name: string }
export type PaymentClientPlatform = 'pc' | 'h5'
export type PaymentExecutionType =
  | 'qrcode'
  | 'alipay_form'
  | 'wechat_jsapi'
  | 'wechat_h5'
  | 'alipay_wap'
  | 'external_redirect'
  | 'deposit'

export interface PaymentClientRuntime {
  platform: PaymentClientPlatform
  isWechatBrowser: boolean
  isAlipayBrowser: boolean
}

interface PayNowOptions {
  navigationTarget?: '_self' | '_blank'
}

const POLL_INTERVAL_MS = 5000
const POLL_TIMEOUT_MS = 60 * 1000
const COUNTDOWN_DEFAULT_MS = POLL_TIMEOUT_MS

function getReturnUrl(orderId: string, payType: string, routePath: string): string {
  if (typeof window === 'undefined' || !window.location?.origin) return ''

  // 支付宝回跳必须落到当前订单的支付结果页；其余方式保留当前地址（含 from=recharge 等 query，F-035）
  if (!isAlipayPayType(payType)) {
    if (window.location.href) return window.location.href.split('#')[0]
    return window.location.origin
  }

  const returnUrl = new URL(routePath || '/payment', window.location.origin)
  if (window.location.search) {
    new URLSearchParams(window.location.search).forEach((value, key) => {
      returnUrl.searchParams.set(key, value)
    })
  }
  returnUrl.searchParams.set('orderId', orderId)
  returnUrl.searchParams.set('payment_return', '1')
  returnUrl.searchParams.set('pay_type', payType)
  return returnUrl.toString()
}

function isImageUrl(value: string) {
  return value.startsWith('data:') || value.startsWith('http://') || value.startsWith('https://')
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return '00 : 00 : 00'
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(' : ')
}

function normalizePaymentStatus(status: unknown): string {
  return String(status ?? '')
    .trim()
    .toLowerCase()
}

function normalizePayType(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '')
}

function isWechatPayType(value: unknown) {
  const payType = normalizePayType(value)
  return payType.includes('wxpay') || payType.includes('wechat')
}

function isAlipayPayType(value: unknown) {
  const payType = normalizePayType(value)
  return payType.includes('alipay')
}

function isDepositPayType(value: unknown) {
  return normalizePayType(value) === 'deposit'
}

function isPaymentSuccessStatus(status: string) {
  return [
    '1',
    'paid',
    'payed',
    'payed_success',
    'success',
    'succeeded',
    'pending_shipment',
    'shipped',
    'completed',
    'done',
    'wait_buyer_confirm',
  ].includes(status)
}

export function resolvePaymentClientRuntime(
  userAgent: string,
  width: number
): PaymentClientRuntime {
  return {
    platform: width < 1024 ? 'h5' : 'pc',
    isWechatBrowser: /micromessenger/i.test(userAgent),
    isAlipayBrowser: /alipayclient/i.test(userAgent),
  }
}

export function resolvePaymentExecutionType({
  runtime,
  selectedPayType,
}: {
  runtime: PaymentClientRuntime
  selectedPayType: string
}): PaymentExecutionType {
  if (isDepositPayType(selectedPayType)) {
    return 'deposit'
  }

  if (normalizePayType(selectedPayType) === 'doumenintl') {
    return 'external_redirect'
  }

  if (isWechatPayType(selectedPayType)) {
    if (runtime.platform === 'pc') {
      return 'qrcode'
    }
    if (runtime.isWechatBrowser) {
      return 'wechat_jsapi'
    }
    return 'wechat_h5'
  }

  if (isAlipayPayType(selectedPayType)) {
    if (runtime.platform === 'pc') {
      return 'alipay_form'
    }
    return 'alipay_wap'
  }

  return 'qrcode'
}

function getPaymentClientRuntime(): PaymentClientRuntime {
  if (import.meta.client && typeof window !== 'undefined' && typeof navigator !== 'undefined') {
    return resolvePaymentClientRuntime(navigator.userAgent || '', window.innerWidth || 1024)
  }

  return {
    platform: 'pc',
    isWechatBrowser: false,
    isAlipayBrowser: false,
  }
}

function extractPaymentRedirectUrl(data: Record<string, any>): string {
  const candidates = [
    data?.mweb_url,
    data?.h5_url,
    data?.redirect_url,
    data?.pay_url,
    data?.code_url,
  ]
  return candidates.find((value) => typeof value === 'string' && /^https?:\/\//i.test(value)) || ''
}

function submitPaymentForm(payment: string, target: '_self' | '_blank' = '_self') {
  if (!import.meta.client || typeof document === 'undefined' || !payment) return false

  const container = document.createElement('div')
  container.style.display = 'none'
  container.innerHTML = payment
  const form = container.querySelector('form')

  if (!form) {
    return false
  }

  form.setAttribute('target', target)
  document.body.appendChild(container)
    ; (form as HTMLFormElement).submit()
  window.setTimeout(() => {
    if (container.parentNode) {
      container.parentNode.removeChild(container)
    }
  }, 1000)
  return true
}

function openPaymentUrl(url: string) {
  if (!import.meta.client || typeof window === 'undefined' || !url) return false
  window.location.assign(url)
  return true
}

function openPaymentUrlInNewTab(url: string) {
  if (
    !url ||
    (typeof import.meta.client !== 'undefined' && !import.meta.client) ||
    typeof window === 'undefined'
  ) {
    return false
  }
  window.open(url, '_blank')
  return true
}

function invokeWeChatJsapiPay(data: Record<string, any>): Promise<void> {
  if (!import.meta.client || typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('WeChat JSAPI is unavailable'))
  }

  return new Promise((resolve, reject) => {
    const invoke = () => {
      const bridge = (window as any).WeixinJSBridge
      if (!bridge?.invoke) {
        reject(new Error('WeChat JSAPI is unavailable'))
        return
      }

      bridge.invoke(
        'getBrandWCPayRequest',
        {
          appId: data?.appId,
          timeStamp: data?.timeStamp,
          nonceStr: data?.nonceStr,
          package: data?.package,
          signType: data?.signType,
          paySign: data?.paySign,
        },
        (result: any) => {
          const errMsg = String(result?.err_msg ?? '').toLowerCase()
          if (errMsg.includes('ok')) {
            resolve()
            return
          }
          reject(new Error(errMsg || 'WeChat JSAPI pay failed'))
        }
      )
    }

    if ((window as any).WeixinJSBridge?.invoke) {
      invoke()
      return
    }

    document.addEventListener('WeixinJSBridgeReady', invoke, { once: true })
  })
}

export function usePayment(orderIdRef: Ref<string | undefined>) {
  const { t } = useI18n()
  const route = useRoute()
  const orderIdValue = computed(() => {
    const v = orderIdRef.value
    return Array.isArray(v) ? v[0] : v
  })

  const paymentMethods = ref<PaymentMethodView[]>([])
  const returnedPayType = route.query.payment_return === '1' ? route.query.pay_type : undefined
  const selectedPayType = ref<string>(
    typeof returnedPayType === 'string' && isAlipayPayType(returnedPayType)
      ? returnedPayType
      : ''
  )
  const orderInfo = ref<{
    total_fee?: string
    total_amount?: string | number
    payStatus?: string
    orderInfo?: {
      total_fee?: string
      total_amount?: string | number
      auto_cancel_time?: string
      auto_cancel_seconds?: number
      [key: string]: any
    }
    [key: string]: any
  } | null>(null)
  const paymentCode = ref<string>('')
  const paymentCodeImage = ref<string>('')
  const loading = ref(false)
  const loadingMethods = ref(false)
  const loadingOrder = ref(false)
  const error = ref<string | null>(null)
  const payResult = ref<'idle' | 'pending' | 'success' | 'fail' | 'unconfirmed'>('idle')
  const pollTimer = ref<ReturnType<typeof setInterval> | null>(null)
  const countdownEndAt = ref<number>(0)
  const countdownTick = ref(0)
  const externalPayUrl = ref('')
  const isExternalWaiting = ref(false)
  /** 储值余额（分）；null 表示尚未拉取 */
  const depositBalanceFen = ref<number | null>(null)
  /** 防止 Strict Mode / 路由抖动导致 bootstrap 并发重复请求 */
  let bootstrapSeq = 0

  const hasOrderId = computed(() => !!orderIdValue.value)
  const paymentNodeType = computed(() => {
    const node = route.query.node_type
    const value = Array.isArray(node) ? node[0] : node
    return value === 'tail' ? ('tail' as const) : undefined
  })
  const isDepositSelected = computed(() => isDepositPayType(selectedPayType.value))
  const isDepositInsufficient = computed(() => {
    if (!isDepositSelected.value || depositBalanceFen.value == null) return false
    return depositBalanceFen.value < resolveOrderPaymentFeeFen(orderInfo.value)
  })
  const canPay = computed(
    () =>
      !!selectedPayType.value &&
      payResult.value === 'idle' &&
      !loading.value &&
      !isDepositInsufficient.value
  )
  const showQrcode = computed(
    () => !!paymentCode.value && ['pending', 'idle'].includes(payResult.value)
  )

  /** 订单应付展示（元）；收银台用 order_new；成功页优先支付宝回跳实付金额 */
  const orderAmountDisplay = computed(() => {
    void payResult.value

    const queryFee = readRechargeQueryFee()
    if (queryFee != null) return (queryFee / 100).toFixed(2)

    if (
      payResult.value === 'success' &&
      route.query.payment_return === '1' &&
      isAlipayPayType(
        Array.isArray(route.query.pay_type) ? route.query.pay_type[0] : route.query.pay_type
      )
    ) {
      const raw = route.query.total_amount
      const yuan = Number(Array.isArray(raw) ? raw[0] : raw)
      if (Number.isFinite(yuan) && yuan >= 0) return yuan.toFixed(2)
    }

    if (!orderInfo.value) return ''
    const feeFen = resolveOrderPaymentFeeFen(orderInfo.value)
    return (feeFen / 100).toFixed(2)
  })

  function readRechargeQueryFee(): number | null {
    if (!import.meta.client) return null
    const route = useRoute()
    const from = String(route.query.from ?? '')
      .trim()
      .toLowerCase()
    const orderId = String(orderIdValue.value ?? '')
    const isRecharge = from === 'recharge' || orderId.toUpperCase().startsWith('CZ')
    if (!isRecharge) return null
    const feeRaw = route.query.totalFee ?? route.query.total_fee
    const fee = Number(Array.isArray(feeRaw) ? feeRaw[0] : feeRaw)
    if (!Number.isFinite(fee) || fee <= 0) return null
    return Math.round(fee)
  }

  const currencySetting = useState<IFrontendCommonSetting>('frontend-currency-setting', () => ({}))
  watch(
    currencySetting,
    (val) => {
      if (val) applyCurrencyFromSetting(val)
    },
    { immediate: true, deep: true }
  )

  /** 订单金额带千分位与动态货币符号 */
  const orderAmountFormatted = computed(() => {
    void currencySetting.value?.currency?.symbol
    const raw = orderAmountDisplay.value
    if (!raw) return formatMoneyYuan(0)
    return formatOrderAmountDisplay(raw)
  })

  /** 剩余支付时间文案，设计稿格式 00 : 28 : 42（依赖 countdownTick 每秒更新） */
  const remainingTimeText = computed(() => {
    void countdownTick.value
    if (countdownEndAt.value <= 0) return '00 : 00 : 00'
    return formatCountdown(Math.max(0, countdownEndAt.value - Date.now()))
  })

  /** 当前选中的支付方式名称（用于支付码区域标题）；API 为 pay_type_name，映射为 name */
  const selectedMethodName = computed(() => {
    const code = selectedPayType.value
    const m = paymentMethods.value.find((x) => (x.code ?? x.pay_type_code) === code)
    return m?.name ?? m?.pay_type_name ?? code ?? ''
  })

  /** 储值余额展示（元，带货币符号） */
  const depositBalanceFormatted = computed(() => {
    void currencySetting.value?.currency?.symbol
    if (depositBalanceFen.value == null) return ''
    return formatMoneyYuan(depositBalanceFen.value / 100)
  })

  async function loadDepositBalance() {
    try {
      const res = await depositApiClient.getDepositInfo()
      const data = (res?.data ?? res ?? {}) as Record<string, any>
      const fen = Number(data?.deposit ?? 0)
      depositBalanceFen.value = Number.isFinite(fen) ? fen : 0
    } catch {
      depositBalanceFen.value = null
    }
  }

  function normalizePaymentList(res: unknown): IPaymentMethodItem[] {
    const list = Array.isArray(res) ? res : ((res as any)?.data ?? [])
    return Array.isArray(list) ? list : []
  }

  /**
   * F-023 / pay-eligibility：结算前判定当前门店是否可用储值支付。
   * eligible=false 时隐藏 deposit。
   */
  async function applyDepositPayEligibility(distributorId: string) {
    try {
      const res = await depositApiClient.getPayEligibility(distributorId)
      const data = ((res as any)?.data ?? res ?? {}) as Record<string, any>
      return {
        eligible: Boolean(data.eligible),
        message: String(data.message ?? '').trim(),
      }
    } catch {
      return null
    }
  }

  function resolvePaymentListDistributorId(): string {
    const fromOrder = extractOrderDistributorId(orderInfo.value)
    if (fromOrder !== '0') return fromOrder

    const rawQuery =
      route.query.distributor_id ?? route.query.shopid ?? route.query.shop_id
    const queryShopId = Array.isArray(rawQuery) ? rawQuery[0] : rawQuery
    if (queryShopId != null && String(queryShopId) !== '') {
      const fromRoute = resolveDistributorId(String(queryShopId))
      if (fromRoute !== '0') return fromRoute
    }

    return fromOrder
  }

  async function loadPaymentMethods() {
    if (!orderIdValue.value) return
    loadingMethods.value = true
    error.value = null
    try {
      const runtime = getPaymentClientRuntime()
      const distributorId = resolvePaymentListDistributorId()
      const isRechargeOrder = String(orderIdValue.value).toUpperCase().startsWith('CZ')
      const res = await paymentApiClient.getPaymentMethodList({
        platform: runtime.platform,
        distributor_id: distributorId,
        ...(isRechargeOrder ? { order_type: 'deposit_recharge' } : {}),
      })
      // HTTP 插件在 onResponse 中已解包一层 data，故 res 可能直接为数组；兼容 res.data 为数组的原始结构
      const items = normalizePaymentList(res)
      paymentMethods.value = items.map((x: IPaymentMethodItem) => ({
        ...x,
        code: x.pay_type_code,
        name: x.pay_type_name,
      }))

      if (!isRechargeOrder) {
        const eligibility = await applyDepositPayEligibility(distributorId)
        if (eligibility && !eligibility.eligible) {
          paymentMethods.value = paymentMethods.value.filter(
            (item) => !isDepositPayType(item.code ?? item.pay_type_code)
          )
        }
      }

      if (paymentMethods.value.length > 0 && !selectedPayType.value) {
        const first = paymentMethods.value[0]
        if (first) selectedPayType.value = first.pay_type_code
      }
      const hasDeposit = paymentMethods.value.some((item) =>
        isDepositPayType(item.code ?? item.pay_type_code)
      )
      if (hasDeposit) {
        await loadDepositBalance()
      } else {
        depositBalanceFen.value = null
      }
    } catch (e: any) {
      error.value = e?.message ?? t('9233eff9.f7af5c')
    } finally {
      loadingMethods.value = false
    }
  }

  async function loadOrderInfo() {
    const id = orderIdValue.value
    if (!id) return
    loadingOrder.value = true
    error.value = null
    // 先清空，避免换单号后短暂/失败时仍展示上一笔金额
    orderInfo.value = null

    // 储值 CZ 单不应走 order_new（会失败或返回无关数据）；有 totalFee 时本地组装即可
    if (seedRechargeOrderInfo(id)) {
      loadingOrder.value = false
      return
    }

    const payType = (selectedPayType.value || paymentMethods.value[0]?.pay_type_code) ?? ''
    try {
      const res = await paymentApiClient.getOrderInfo(id, { pay_type: payType })
      orderInfo.value = res?.data ?? res ?? null

      if (extractOrderDistributorId(orderInfo.value) === '0') {
        try {
          const detailRes = await orderApiClient.getOrderDetail(id)
          const detail = (detailRes?.data ?? detailRes) as Record<string, any> | null
          const fromDetail = extractOrderDistributorId(detail)
          if (fromDetail !== '0' && orderInfo.value) {
            orderInfo.value = { ...orderInfo.value, distributor_id: fromDetail }
          }
        } catch {
          // 详情补店铺 ID 失败时不阻断支付页
        }
      }
    } catch (e: any) {
      error.value = e?.message ?? t('9233eff9.6331d2')
    } finally {
      loadingOrder.value = false
    }
  }

  function seedRechargeOrderInfo(orderId: string): boolean {
    const fee = readRechargeQueryFee()
    if (fee == null) return false
    orderInfo.value = {
      order_id: orderId,
      total_fee: String(fee),
      total_amount: String(fee),
      payStatus: 'pending',
    }
    return true
  }

  function stopPolling() {
    if (pollTimer.value) {
      clearInterval(pollTimer.value)
      pollTimer.value = null
    }
  }

  function resetPaymentUiState() {
    orderInfo.value = null
    paymentMethods.value = []
    selectedPayType.value = ''
    paymentCode.value = ''
    paymentCodeImage.value = ''
    payResult.value = 'idle'
    error.value = null
    countdownEndAt.value = 0
    isExternalWaiting.value = false
    externalPayUrl.value = ''
    depositBalanceFen.value = null
    stopPolling()
  }

  function markPaymentUnconfirmed() {
    payResult.value = 'unconfirmed'
    isExternalWaiting.value = false
    error.value = null
  }

  async function checkPaymentResult(): Promise<boolean> {
    const id = orderIdValue.value
    if (!id) return false
    const payType = (selectedPayType.value || paymentMethods.value[0]?.pay_type_code) ?? ''
    try {
      const res = await paymentApiClient.getOrderInfo(id, { pay_type: payType })
      const data = res?.data ?? res
      const status = normalizePaymentStatus(data?.payStatus ?? data?.orderInfo?.order_status ?? '')
      const depositAdvancePaid =
        data?.is_presale === true &&
        data?.presale_type === 'deposit' &&
        data?.pay_status === 'ADVANCE_PAY'
      if (isPaymentSuccessStatus(status) || depositAdvancePaid) {
        payResult.value = 'success'
        isExternalWaiting.value = false
        stopPolling()
        if (import.meta.client && String(id).toUpperCase().startsWith('CZ')) {
          try {
            sessionStorage.removeItem('deposit_recharge_pending')
          } catch {
            // ignore
          }
        }
        void loadDepositBalance()
        return true
      }
    } catch {
      // 单次轮询失败不改变状态，继续轮询
    }
    return false
  }

  function startPolling() {
    stopPolling()
    const startedAt = Date.now()
    pollTimer.value = setInterval(async () => {
      if (Date.now() - startedAt > POLL_TIMEOUT_MS) {
        stopPolling()
        const hasPaid = await checkPaymentResult()
        if (!hasPaid) {
          markPaymentUnconfirmed()
        }
        return
      }
      await checkPaymentResult()
    }, POLL_INTERVAL_MS)
  }

  async function payNow(options: PayNowOptions = {}) {
    const id = orderIdValue.value
    if (!id || !selectedPayType.value) return
    if (isDepositPayType(selectedPayType.value) && isDepositInsufficient.value) {
      error.value = t('eab46cc2.depositInsufficient')
      return
    }
    const navigationTarget = options.navigationTarget ?? '_blank'
    loading.value = true
    error.value = null
    payResult.value = 'pending'
    paymentCode.value = ''
    paymentCodeImage.value = ''
    isExternalWaiting.value = false
    try {
      const runtime = getPaymentClientRuntime()
      const res = await paymentApiClient.getOrderPaymentInfo({
        order_id: id,
        pay_type: selectedPayType.value,
        return_url: getReturnUrl(id, selectedPayType.value, route.path),
        pay_channel: selectedPayType.value,
        ...(paymentNodeType.value ? { node_type: paymentNodeType.value } : {}),
      })
      const data = (res?.data ?? res ?? {}) as Record<string, any>
      const paymentForm = res?.payment ?? res?.data?.payment ?? ''
      const executionType = resolvePaymentExecutionType({
        runtime,
        selectedPayType: selectedPayType.value,
      })
      const code = res?.code_url ?? res?.data?.code_url ?? ''

      switch (executionType) {
        case 'deposit': {
          // 余额支付：POST /payment 成功即视为扣款完成（对齐 H5 depositPay）
          await checkPaymentResult()
          payResult.value = 'success'
          void loadDepositBalance()
          return
        }
        case 'qrcode':
          paymentCode.value = code || ''
          if (!paymentCode.value) {
            payResult.value = 'fail'
            error.value = t('9233eff9.874265')
            return
          }
          paymentCodeImage.value = isImageUrl(code)
            ? code
            : await QRCode.toDataURL(code, { width: 200, margin: 1 })
          countdownEndAt.value = Date.now() + COUNTDOWN_DEFAULT_MS
          startPolling()
          return
        case 'alipay_form':
          if (submitPaymentForm(paymentForm, navigationTarget)) {
            countdownEndAt.value = Date.now() + COUNTDOWN_DEFAULT_MS
            startPolling()
            return
          }
          break
        case 'wechat_jsapi':
          await invokeWeChatJsapiPay(data)
          countdownEndAt.value = Date.now() + COUNTDOWN_DEFAULT_MS
          startPolling()
          return
        case 'wechat_h5': {
          const paymentUrl = extractPaymentRedirectUrl(data)
          if (openPaymentUrl(paymentUrl)) {
            countdownEndAt.value = Date.now() + COUNTDOWN_DEFAULT_MS
            startPolling()
            return
          }
          break
        }
        case 'alipay_wap': {
          if (submitPaymentForm(paymentForm)) {
            countdownEndAt.value = Date.now() + COUNTDOWN_DEFAULT_MS
            startPolling()
            return
          }
          const paymentUrl = extractPaymentRedirectUrl(data)
          if (openPaymentUrl(paymentUrl)) {
            countdownEndAt.value = Date.now() + COUNTDOWN_DEFAULT_MS
            startPolling()
            return
          }
          break
        }
        case 'external_redirect': {
          const payUrl = data?.pay_url || extractPaymentRedirectUrl(data)
          const didOpen =
            navigationTarget === '_self' ? openPaymentUrl(payUrl) : openPaymentUrlInNewTab(payUrl)
          if (didOpen) {
            externalPayUrl.value = payUrl
            isExternalWaiting.value = true
            payResult.value = 'pending'
            countdownEndAt.value = Date.now() + COUNTDOWN_DEFAULT_MS
            startPolling()
            return
          }
          break
        }
      }

      payResult.value = 'fail'
      isExternalWaiting.value = false
      error.value = t('9233eff9.874265')
    } catch (e: any) {
      payResult.value = 'fail'
      isExternalWaiting.value = false
      error.value = e?.message ?? t('9233eff9.bd87f5')
    } finally {
      loading.value = false
    }
  }

  function reopenExternalPay() {
    if (externalPayUrl.value) {
      openPaymentUrlInNewTab(externalPayUrl.value)
    }
  }

  async function recheckPaymentResult() {
    loading.value = true
    error.value = null
    try {
      const hasPaid = await checkPaymentResult()
      if (!hasPaid) {
        markPaymentUnconfirmed()
      }
    } finally {
      loading.value = false
    }
  }

  /**
   * 清掉上一笔订单留下的支付态：
   * /payment 在订单间切换时组件是复用的，若不清，会直接显示上一笔的
   * 「支付结果暂未确认」而不是收银台。
   */
  function resetTransientState() {
    stopPolling()
    payResult.value = 'idle'
    paymentCode.value = ''
    paymentCodeImage.value = ''
    countdownEndAt.value = 0
    countdownTick.value = 0
    isExternalWaiting.value = false
    externalPayUrl.value = ''
    error.value = null
  }

  function retry() {
    error.value = null
    payResult.value = 'idle'
    paymentCode.value = ''
    paymentCodeImage.value = ''
    countdownEndAt.value = 0
    isExternalWaiting.value = false
    stopPolling()
  }

  async function bootstrapPayment() {
    const seq = ++bootstrapSeq
    await loadOrderInfo()
    if (seq !== bootstrapSeq) return
    await loadPaymentMethods()
    if (seq !== bootstrapSeq) return

    const payTypeQ = route.query.pay_type
    const payTypeFromQuery = Array.isArray(payTypeQ) ? payTypeQ[0] : payTypeQ
    const isAlipayReturn =
      route.query.payment_return === '1' &&
      isAlipayPayType(String(payTypeFromQuery ?? selectedPayType.value))

    if (!isAlipayReturn) return

    // 支付宝同步回跳带 total_amount 时直接成功展示，不依赖 order_new（keepalive 回跳也可能未触发轮询）
    const totalRaw = route.query.total_amount
    const paidYuan = Number(Array.isArray(totalRaw) ? totalRaw[0] : totalRaw)
    if (Number.isFinite(paidYuan) && paidYuan >= 0) {
      payResult.value = 'success'
      stopPolling()
      void loadDepositBalance()
      return
    }

    const hasPaid = await checkPaymentResult()
    if (!hasPaid) {
      payResult.value = 'pending'
      countdownEndAt.value = Date.now() + COUNTDOWN_DEFAULT_MS
      startPolling()
    }
  }

  onMounted(() => {
    if (import.meta.client && orderIdValue.value) {
      bootstrapPayment()
    }
  })

  // 同 path 仅改 query（含同 orderId 复用 + totalFee/_t、预售尾款 node_type）时也要重载
  const paymentRouteKey = computed(() => {
    if (!import.meta.client) return orderIdValue.value || ''
    const route = useRoute()
    return [
      orderIdValue.value || '',
      route.query.totalFee ?? route.query.total_fee ?? '',
      route.query.from ?? '',
      route.query._t ?? '',
      route.query.node_type ?? '',
      route.query.payment_return ?? '',
      route.query.pay_type ?? '',
    ].join('|')
  })

  /**
   * app.vue 的 `<NuxtPage :keepalive="{ max: 10 }">` 优先级高于页面 meta，
   * 支付页仍会被缓存：重新进入时（订单可能相同）必须重置，否则会接着显示
   * 上一次的「支付结果暂未确认」。
   */
  let paymentActivatedOnce = false
  onActivated(() => {
    if (!import.meta.client) return
    // 首次挂载与 onMounted 同时触发，不重复请求
    if (!paymentActivatedOnce) {
      paymentActivatedOnce = true
      return
    }
    resetTransientState()
    if (orderIdValue.value) {
      bootstrapPayment()
    }
  })

  watch(paymentRouteKey, (key, prevKey) => {
    if (!import.meta.client) return
    // 初次挂载由 onMounted 拉数，避免重复请求
    if (prevKey === undefined) return
    if (key === prevKey) return

    resetPaymentUiState()
    if (orderIdValue.value) {
      seedRechargeOrderInfo(orderIdValue.value)
      bootstrapPayment()
    } else {
      paymentMethods.value = []
      orderInfo.value = null
      depositBalanceFen.value = null
    }
  })

  const countdownInterval = ref<ReturnType<typeof setInterval> | null>(null)
  watch(countdownEndAt, (end) => {
    if (countdownInterval.value) {
      clearInterval(countdownInterval.value)
      countdownInterval.value = null
    }
    if (end > Date.now()) {
      countdownTick.value = 0
      countdownInterval.value = setInterval(() => {
        countdownTick.value += 1000
        if (Date.now() >= countdownEndAt.value && countdownInterval.value) {
          clearInterval(countdownInterval.value)
          countdownInterval.value = null
        }
      }, 1000)
    }
  })

  onUnmounted(() => {
    if (countdownInterval.value) {
      clearInterval(countdownInterval.value)
    }
  })

  return {
    orderIdValue,
    paymentMethods,
    selectedPayType,
    orderInfo,
    paymentCode,
    paymentCodeImage,
    loading,
    loadingMethods,
    loadingOrder,
    error,
    payResult,
    hasOrderId,
    canPay,
    showQrcode,
    isExternalWaiting,
    isDepositSelected,
    isDepositInsufficient,
    depositBalanceFen,
    depositBalanceFormatted,
    orderAmountDisplay,
    orderAmountFormatted,
    remainingTimeText,
    selectedMethodName,
    loadPaymentMethods,
    loadOrderInfo,
    bootstrapPayment,
    payNow,
    reopenExternalPay,
    recheckPaymentResult,
    retry,
    stopPolling,
  }
}
