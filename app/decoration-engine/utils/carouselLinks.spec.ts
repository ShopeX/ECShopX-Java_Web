import { describe, expect, it } from 'vitest'
import { resolveBlockSettings } from './resolveSettings'
import { createDecorationLinkResolver, type DecorationLinkValue } from './resolveDecorationLink'

const resolver = createDecorationLinkResolver((path) => `/zh-CN${path}`)

describe('carousel image link settings', () => {
  it.each([
    [{ linkType: 0, linkPage: 'goods', id: '123' }, '/zh-CN/products/123'],
    [
      { linkType: 0, linkPage: 'sale_category', id: '12' },
      '/zh-CN/collections/12?link_type=sale_category',
    ],
    [{ linkType: 0, linkPage: 'category', id: '34' }, '/zh-CN/collections/34?link_type=category'],
    [{ linkType: 0, linkPage: 'custom_page', id: '56' }, '/zh-CN/custom/56'],
    [{ linkType: 0, linkPage: 'store', id: '78' }, '/zh-CN/shop/78'],
    [{ linkType: 0, linkPage: 'link', id: 'memberSign' }, '/zh-CN/account/sign-in'],
    [{ linkType: 1, linkUrl: 'https://example.test/banner' }, 'https://example.test/banner'],
    ['https://example.test/legacy', 'https://example.test/legacy'],
    ['/collections/all', '/zh-CN/collections/all'],
  ])('preserves and resolves configured link %j', (link, expected) => {
    const settings = resolveBlockSettings('image', { link })
    expect(settings.link).toEqual(link)
    expect(resolver.resolveHref(settings.link as DecorationLinkValue)).toBe(expected)
    expect(
      resolver.resolveHref(settings.link as DecorationLinkValue, { preview: true })
    ).toBeUndefined()
  })

  it('leaves images without a configured link non-navigable', () => {
    const settings = resolveBlockSettings('image', { pc_image: '/banner.jpg' })
    expect(resolver.resolveHref(settings.link as DecorationLinkValue)).toBeUndefined()
  })

  it('does not share link defaults between images', () => {
    const first = resolveBlockSettings('image', {})
    const second = resolveBlockSettings('image', {})
    ;(first.link as Record<string, unknown>).id = '123'
    expect((second.link as Record<string, unknown>).id).toBe('')
  })
})
