import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ItemApiClient } from './ItemApiClient'

const httpMock = vi.fn()
let activeHttp = httpMock

vi.stubGlobal('useNuxtApp', () => ({
  $api: activeHttp,
}))

describe('ItemApiClient.getItemDetail across SSR requests', () => {
  it('uses the current request API after another request has loaded a product', async () => {
    const firstRequestApi = vi.fn().mockResolvedValue({ itemName: 'another tenant' })
    const currentRequestApi = vi.fn().mockResolvedValue({ itemName: 'current tenant' })
    const client = new ItemApiClient()

    activeHttp = firstRequestApi
    await client.getItemDetail({ id: '123' })
    activeHttp = currentRequestApi

    await expect(client.getItemDetail({ id: '123' })).resolves.toEqual({
      itemName: 'current tenant',
    })
  })
})

describe('ItemApiClient.getItemList', () => {
  beforeEach(() => {
    activeHttp = httpMock
    httpMock.mockReset()
    httpMock.mockResolvedValue({})
  })

  const baseParams = {
    page: '1',
    pageSize: '20',
    item_type: 'normal',
    main_category: '6875',
    is_tdk: '1',
    type: '0',
  }

  it('sends main_category for management category', async () => {
    const client = new ItemApiClient()
    await client.getItemList(baseParams)

    expect(httpMock).toHaveBeenCalledTimes(1)
    expect(httpMock).toHaveBeenCalledWith('/wxapp/goods/items', {
      method: 'GET',
      query: expect.objectContaining({
        page: '1',
        pageSize: '20',
        item_type: 'normal',
        main_category: '6875',
        is_tdk: '1',
        type: '0',
      }),
      cache: 'default',
    })

    const query = httpMock.mock.calls[0]?.[1]?.query
    expect(query.category_id).toBeUndefined()
  })

  it('forwards sale category_id without main_category', async () => {
    const client = new ItemApiClient()
    await client.getItemList({
      page: '1',
      pageSize: '20',
      item_type: 'normal',
      is_tdk: '1',
      type: '0',
      category_id: '6539',
    })

    const query = httpMock.mock.calls[0]?.[1]?.query
    expect(query.main_category).toBeUndefined()
    expect(query.category_id).toBe('6539')
  })

  it.each([
    ['sales', '1'],
    ['price_desc', '2'],
    ['price_asc', '3'],
    ['new', '4'],
  ])('maps PLP sort %s to goodsSort %s', async (sort, goodsSort) => {
    const client = new ItemApiClient()
    await client.getItemList({ ...baseParams, sort })

    const query = httpMock.mock.calls[0]?.[1]?.query
    expect(query.goodsSort).toBe(goodsSort)
    expect(query.sort).toBeUndefined()
  })

  it('omits goodsSort for the default ordering', async () => {
    const client = new ItemApiClient()
    await client.getItemList(baseParams)

    expect(httpMock.mock.calls[0]?.[1]?.query.goodsSort).toBeUndefined()
  })
})

describe('ItemApiClient.matchRecommendations', () => {
  beforeEach(() => {
    httpMock.mockReset()
    httpMock.mockResolvedValue({ data: { items: [] } })
  })

  it('posts scene and main item ids without invalid distributor_id', async () => {
    const client = new ItemApiClient()
    await client.matchRecommendations({
      scene: 'detail',
      distributor_id: 0,
      main_item_ids: [101, 202],
      exclude_item_ids: [303],
    })

    expect(httpMock).toHaveBeenCalledWith('/wxapp/goods/recommendations/match', {
      method: 'POST',
      body: {
        scene: 'detail',
        main_item_ids: [101, 202],
        exclude_item_ids: [303],
      },
      useJson: true,
      skipErrorCodes: [400],
      cache: 'default',
    })
  })

  it('includes distributor_id when it is a real store id', async () => {
    const client = new ItemApiClient()
    await client.matchRecommendations({
      scene: 'cart',
      distributor_id: 284,
      main_item_ids: [101],
    })

    expect(httpMock).toHaveBeenCalledWith('/wxapp/goods/recommendations/match', {
      method: 'POST',
      body: {
        scene: 'cart',
        distributor_id: 284,
        main_item_ids: [101],
      },
      useJson: true,
      skipErrorCodes: [400],
      cache: 'default',
    })
  })
})
