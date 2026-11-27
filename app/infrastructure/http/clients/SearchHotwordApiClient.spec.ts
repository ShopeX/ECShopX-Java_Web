import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SearchHotwordApiClient } from './SearchHotwordApiClient'

const httpMock = vi.fn()

vi.stubGlobal('useNuxtApp', () => ({
  $api: httpMock,
}))

describe('SearchHotwordApiClient.getHotwords', () => {
  beforeEach(() => {
    httpMock.mockReset()
    httpMock.mockResolvedValue({ total_count: 0, list: [] })
  })

  it('requests front hotwords with channel=pc for Web', async () => {
    const client = new SearchHotwordApiClient()
    await client.getHotwords({ channel: 'pc' })

    expect(httpMock).toHaveBeenCalledWith('/wxapp/goods/hotwords', {
      method: 'GET',
      query: { channel: 'pc' },
    })
  })
})
