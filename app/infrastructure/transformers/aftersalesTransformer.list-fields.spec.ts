import { describe, expect, it } from 'vitest'
import { AftersalesTransformer } from './aftersalesTransformer'

describe('AftersalesTransformer.toAftersalesOrderModel list fields', () => {
  it('maps order_id and create_time to orderId and applyTime', () => {
    const model = AftersalesTransformer.toAftersalesOrderModel({
      aftersales_id: 'as-1',
      order_id: 'ORD-1001',
      create_time: 1700000000,
      aftersales_status: '2',
      detail: [],
    })

    expect(model.orderId).toBe('ORD-1001')
    expect(model.applyTime).toBe('2023-11-15 06:13:20')
  })

  it('returns empty applyTime when create_time is missing', () => {
    const model = AftersalesTransformer.toAftersalesOrderModel({
      aftersales_id: 'as-2',
      order_id: 'ORD-1002',
      aftersales_status: '0',
      detail: [],
    })

    expect(model.orderId).toBe('ORD-1002')
    expect(model.applyTime).toBe('')
  })
})

describe('AftersalesTransformer.toAftersalesDetailModel apply time', () => {
  it('maps aftersales create_time to applyTime separately from orderTime', () => {
    const model = AftersalesTransformer.toAftersalesDetailModel({
      aftersales_bn: 'AS-9',
      order_id: 'ORD-9',
      create_time: 1700000000,
      aftersales_status: '2',
      order_info: {
        create_time: 1690000000,
      },
      detail: [],
    })

    expect(model.applyTime).toBe('2023-11-15 06:13:20')
    expect(model.orderTime).toBe('2023-07-22 12:26:40')
  })
})
