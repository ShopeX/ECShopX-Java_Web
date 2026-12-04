import { describe, expect, it, vi } from 'vitest'
import { OrderApiClient } from './OrderApiClient'

const http = vi.fn().mockResolvedValue({})
vi.stubGlobal('useNuxtApp', () => ({ $api: http }))

describe('OrderApiClient.getOrderList', () => {
  it('sends an order number to the list endpoint', async () => {
    await new OrderApiClient().getOrderList({ order_id: '12345' })

    expect(http).toHaveBeenCalledWith('/wxapp/orders', {
      method: 'GET',
      query: expect.objectContaining({ order_id: '12345' }),
    })
  })
})
