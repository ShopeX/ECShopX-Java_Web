import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OrderStatus } from '~/types/api/order'
import { useOrders } from './useOrders'
import { useAftersalesOrders } from './useAftersalesOrders'

const { getOrderList, getAftersalesList } = vi.hoisted(() => ({
  getOrderList: vi.fn(),
  getAftersalesList: vi.fn(),
}))

vi.mock('~/infrastructure/http/clients/OrderApiClient', () => ({
  orderApiClient: { getOrderList },
}))
vi.mock('~/infrastructure/http/clients/AftersalesApiClient', () => ({
  aftersalesApiClient: { getAftersalesList },
}))
vi.mock('~/infrastructure/transformers/orderTransformer', () => ({
  OrderTransformer: { toOrderListModel: () => ({ orders: [], total: 0 }) },
}))
vi.mock('~/infrastructure/transformers/aftersalesTransformer', () => ({
  AftersalesTransformer: { toAftersalesListModel: () => ({ orders: [], total: 0 }) },
}))
beforeEach(() => {
  getOrderList.mockReset().mockResolvedValue({})
  getAftersalesList.mockReset().mockResolvedValue({})
  vi.stubGlobal('useToastMessage', () => ({ show: vi.fn() }))
  vi.stubGlobal('useModal', () => ({ confirm: vi.fn() }))
  vi.stubGlobal('useI18n', () => ({ t: (key: string) => key }))
  vi.stubGlobal('useOrderCancel', () => ({
    reasonModalVisible: { value: false },
    cancelSubmitting: { value: false },
    requestCancel: vi.fn(),
    submitCancel: vi.fn(),
    closeReasonModal: vi.fn(),
  }))
})

describe('order number search', () => {
  it('keeps the submitted number through order tabs and pages, then clears it', async () => {
    const orders = useOrders()

    await orders.searchOrders(' 12345 ')
    expect(getOrderList).toHaveBeenLastCalledWith({
      status: 0,
      page: 1,
      pageSize: 10,
      order_id: '12345',
    })

    await orders.changeStatus(OrderStatus.PENDING_PAYMENT)
    await orders.loadOrders(OrderStatus.PENDING_PAYMENT, 2)
    expect(getOrderList).toHaveBeenLastCalledWith({
      status: 5,
      page: 2,
      pageSize: 10,
      order_id: '12345',
    })

    await orders.searchOrders('')
    expect(getOrderList).toHaveBeenLastCalledWith({
      status: 5,
      page: 1,
      pageSize: 10,
      order_id: undefined,
    })
  })

  it('keeps the submitted number through aftersales tabs and pages, then clears it', async () => {
    const aftersales = useAftersalesOrders()

    await aftersales.searchOrders(' 12345 ')
    expect(getAftersalesList).toHaveBeenLastCalledWith({
      page: 1,
      pageSize: 10,
      aftersales_status: undefined,
      order_id: '12345',
    })

    await aftersales.changeStatus('processing')
    await aftersales.loadAftersalesOrders('processing', 2)
    expect(getAftersalesList).toHaveBeenLastCalledWith({
      page: 2,
      pageSize: 10,
      aftersales_status: '1',
      order_id: '12345',
    })

    await aftersales.searchOrders('')
    expect(getAftersalesList).toHaveBeenLastCalledWith({
      page: 1,
      pageSize: 10,
      aftersales_status: '1',
      order_id: undefined,
    })
  })
})
