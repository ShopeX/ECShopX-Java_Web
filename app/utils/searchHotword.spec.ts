import { describe, expect, it } from 'vitest'
import {
  limitSearchHotwords,
  resolveHotwordClickAction,
  type SearchHotwordItem,
} from './searchHotword'

function hotword(
  partial: Partial<SearchHotwordItem> & Pick<SearchHotwordItem, 'id' | 'content'>
): SearchHotwordItem {
  return { type: 'text', jump_page: null, ...partial }
}

describe('limitSearchHotwords', () => {
  it('keeps at most 8 items', () => {
    const list = Array.from({ length: 12 }, (_, i) => hotword({ id: i + 1, content: `w${i + 1}` }))
    expect(limitSearchHotwords(list).map((item) => item.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })
})

describe('resolveHotwordClickAction', () => {
  const localePath = (path: string) => `/zh-CN${path}`

  it('navigates when jump_page is valid', () => {
    expect(
      resolveHotwordClickAction(
        hotword({
          id: 1,
          content: '春季上新',
          jump_page: '{"linkPage":"goods","id":"1001"}',
        }),
        localePath
      )
    ).toEqual({ type: 'navigate', href: '/zh-CN/products/1001' })
  })

  it('searches by content when jump_page is missing', () => {
    expect(resolveHotwordClickAction(hotword({ id: 2, content: '手袋' }), localePath)).toEqual({
      type: 'search',
      keyword: '手袋',
    })
  })
})
