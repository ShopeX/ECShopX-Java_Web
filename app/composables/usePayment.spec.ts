import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { paymentApiClient } from '~/infrastructure/http/clients'
import { usePayment } from './usePayment'

vi.mock('~/infrastructure/http/clients', () => ({
  paymentApiClient: {
    getOrderPaymentInfo: vi.fn(),
    getOrderInfo: vi.fn(),
    getPaymentMethodList: vi.fn(),
  },
}))

const payUrl = 'https://pay.example.com/doumen'

describe('payment success amount display', () => {
  beforeEach(() => {
    vi.stubGlobal('useI18n', () => ({ t: (key: string) => key }))
    vi.stubGlobal('useState', <T,>(_key: string, init: () => T) => ref(init()))
    vi.stubGlobal('window', { innerWidth: 1280 })
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0' })
    vi.mocked(paymentApiClient.getOrderInfo).mockResolvedValue({
      data: {
        order_id: 'o-1',
        is_presale: true,
        presale_type: 'deposit',
        pay_fee: 0,
        payStatus: 'success',
      },
    })
    vi.mocked(paymentApiClient.getPaymentMethodList).mockResolvedValue([
      { pay_type_code: 'alipay', pay_type_name: '支付宝' },
    ] as any)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('shows alipay return total_amount when order_new pay_fee is zero', async () => {
    vi.stubGlobal('useRoute', () => ({
      path: '/payment',
      query: {
        orderId: 'o-1',
        payment_return: '1',
        pay_type: 'alipay',
        total_amount: '0.01',
      },
    }))
    const payment = usePayment(ref('o-1'))
    await payment.bootstrapPayment()

    expect(payment.payResult.value).toBe('success')
    expect(payment.orderAmountDisplay.value).toBe('0.01')
  })
})

describe('doumen_intl external redirect waiting state', () => {
  let warnSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-28T00:00:00Z'))
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.mocked(paymentApiClient.getOrderPaymentInfo).mockResolvedValue({ data: { pay_url: payUrl } })
    vi.mocked(paymentApiClient.getOrderInfo).mockResolvedValue({
      data: { order_id: 'presale-order-1', total_fee: '1000', payStatus: 'pending' },
    })
    vi.stubGlobal('useI18n', () => ({ t: (key: string) => key }))
    vi.stubGlobal('useRoute', () => ({ path: '/payment', query: {} }))
    vi.stubGlobal('useState', <T,>(_key: string, init: () => T) => ref(init()))
    vi.stubGlobal('window', {
      open: vi.fn(),
      location: { origin: 'https://shop.example.com', assign: vi.fn() },
      innerWidth: 1280,
    })
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0',
    })
  })

  afterEach(() => {
    warnSpy.mockRestore()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('opens external_redirect in a new tab and keeps the current page waiting', async () => {
    const payment = usePayment(ref('order-1'))
    payment.selectedPayType.value = 'doumen_intl'

    await payment.payNow()

    expect(window.open).toHaveBeenCalledWith(payUrl, '_blank')
    expect(window.location.assign).not.toHaveBeenCalled()
    expect(payment.isExternalWaiting.value).toBe(true)
    expect(payment.payResult.value).toBe('pending')
    expect(payment.remainingTimeText.value).toBe('00 : 01 : 00')

    vi.advanceTimersByTime(5000)
    await vi.runOnlyPendingTimersAsync()
    expect(paymentApiClient.getOrderInfo).toHaveBeenCalledWith('order-1', {
      pay_type: 'doumen_intl',
    })
  })

  it('reopens the same external pay url after payment starts', async () => {
    const payment = usePayment(ref('order-1'))
    payment.selectedPayType.value = 'doumen_intl'

    await payment.payNow()
    vi.mocked(window.open).mockClear()
    payment.reopenExternalPay()

    expect(window.open).toHaveBeenCalledWith(payUrl, '_blank')
  })

  it('marks external payment as unconfirmed instead of failed when polling times out', async () => {
    const payment = usePayment(ref('order-1'))
    payment.selectedPayType.value = 'doumen_intl'

    await payment.payNow()

    vi.advanceTimersByTime(65000)
    await vi.runOnlyPendingTimersAsync()

    expect(payment.payResult.value).toBe('unconfirmed')
    expect(payment.isExternalWaiting.value).toBe(false)
    expect(payment.error.value).toBeNull()
  })

  it('marks payment success when manual recheck finds a paid order', async () => {
    const payment = usePayment(ref('order-1'))
    payment.selectedPayType.value = 'doumen_intl'

    await payment.payNow()
    vi.advanceTimersByTime(65000)
    await vi.runOnlyPendingTimersAsync()

    vi.mocked(paymentApiClient.getOrderInfo).mockResolvedValue({
      data: { order_id: 'presale-order-1', total_fee: '1000', payStatus: 'paid' },
    })
    await payment.recheckPaymentResult()

    expect(payment.payResult.value).toBe('success')
    expect(payment.isExternalWaiting.value).toBe(false)
  })

  it('sends Alipay back to this order payment result instead of the storefront', async () => {
    vi.stubGlobal('useRoute', () => ({ path: '/zh-CN/payment', query: {} }))
    const payment = usePayment(ref('presale-order-1'))
    payment.selectedPayType.value = 'alipay'

    await payment.payNow()

    const request = vi.mocked(paymentApiClient.getOrderPaymentInfo).mock.calls[0]?.[0]
    const returnUrl = new URL(request?.return_url ?? '')
    expect(returnUrl.origin).toBe('https://shop.example.com')
    expect(returnUrl.pathname).toBe('/zh-CN/payment')
    expect(returnUrl.searchParams.get('orderId')).toBe('presale-order-1')
    expect(returnUrl.searchParams.get('payment_return')).toBe('1')
    expect(returnUrl.searchParams.get('pay_type')).toBe('alipay')
  })

  it('shows success after an Alipay return confirms the deposit payment', async () => {
    vi.stubGlobal('useRoute', () => ({
      path: '/payment',
      query: { orderId: 'presale-order-1', payment_return: '1', pay_type: 'alipay' },
    }))
    vi.mocked(paymentApiClient.getOrderInfo).mockResolvedValue({
      data: {
        order_id: 'presale-order-1',
        total_fee: '1000',
        payStatus: '1',
        orderInfo: { order_status: 'WAIT_BUYER_PAY_TAIL' },
      },
    })
    vi.mocked(paymentApiClient.getPaymentMethodList).mockResolvedValue([
      { pay_type_code: 'alipay', pay_type_name: '支付宝' },
    ] as any)
    const payment = usePayment(ref('presale-order-1'))

    await payment.bootstrapPayment()

    expect(payment.payResult.value).toBe('success')
  })

  it('treats deposit presale ADVANCE_PAY as success when payStatus is still fail', async () => {
    vi.stubGlobal('useRoute', () => ({
      path: '/payment',
      query: { orderId: 'presale-order-1', payment_return: '1', pay_type: 'alipay' },
    }))
    vi.mocked(paymentApiClient.getOrderInfo).mockResolvedValue({
      data: {
        order_id: 'presale-order-1',
        is_presale: true,
        presale_type: 'deposit',
        payStatus: 'fail',
        pay_status: 'ADVANCE_PAY',
      },
    })
    vi.mocked(paymentApiClient.getPaymentMethodList).mockResolvedValue([
      { pay_type_code: 'alipay', pay_type_name: '支付宝' },
    ] as any)
    const payment = usePayment(ref('presale-order-1'))

    await payment.bootstrapPayment()

    expect(payment.payResult.value).toBe('success')
  })

  it('keeps an unconfirmed Alipay return pending until the order reports payment', async () => {
    vi.stubGlobal('useRoute', () => ({
      path: '/payment',
      query: { orderId: 'presale-order-1', payment_return: '1', pay_type: 'alipay' },
    }))
    vi.mocked(paymentApiClient.getPaymentMethodList).mockResolvedValue([
      { pay_type_code: 'alipay', pay_type_name: '支付宝' },
    ] as any)
    const payment = usePayment(ref('presale-order-1'))

    await payment.bootstrapPayment()

    expect(payment.payResult.value).toBe('pending')
    vi.mocked(paymentApiClient.getOrderInfo).mockResolvedValue({
      data: { order_id: 'presale-order-1', total_fee: '1000', payStatus: '1' },
    })
    await vi.advanceTimersByTimeAsync(5000)
    expect(payment.payResult.value).toBe('success')
  })
})
