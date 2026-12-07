import { describe, expect, it } from 'vitest'
import {
  buildProductDetailJsonLd,
  normalizeProductPics,
  parseItemTdkContent,
  resolveProductInStockForSeo,
  resolveProductSeoCopy,
  stripHtmlForMeta,
  toAbsoluteUrl,
  truncateMeta,
} from './productDetailSeo'

describe('productDetailSeo', () => {
  it('strips html and truncates meta description', () => {
    expect(stripHtmlForMeta('<p>你好&nbsp;<strong>世界</strong></p>')).toBe('你好 世界')
    expect(truncateMeta('a'.repeat(200), 160).endsWith('…')).toBe(true)
  })

  it('resolves seo copy from item fields', () => {
    const copy = resolveProductSeoCopy(
      {
        item_id: '1',
        itemName: '滑雪镜',
        brief: '轻量防雾',
        pics: ['https://cdn.example.com/a.jpg'],
      } as any,
      '暂无'
    )
    expect(copy.pageTitle).toBe('滑雪镜 - ECSHOPX')
    expect(copy.productName).toBe('滑雪镜')
    expect(copy.description).toBe('轻量防雾')
    expect(copy.image).toBe('https://cdn.example.com/a.jpg')
  })

  it('prefers tdk_content for page title, description and keywords', () => {
    const tdkJson = JSON.stringify({
      title: '【SEO】花知晓粉饼',
      mate_description: '后台维护的商品描述',
      mate_keywords: '花知晓,粉饼',
    })
    const copy = resolveProductSeoCopy(
      {
        item_id: '9',
        itemName: '全款预售商品',
        brief: '简介',
        pics: [],
        tdk_content: tdkJson,
      } as any,
      '暂无'
    )
    expect(copy.pageTitle).toBe('【SEO】花知晓粉饼')
    expect(copy.description).toBe('后台维护的商品描述')
    expect(copy.keywords).toBe('花知晓,粉饼')
    expect(copy.productName).toBe('全款预售商品')
  })

  it('parses tdk_content object', () => {
    expect(parseItemTdkContent('{"title":"a"}')?.title).toBe('a')
    expect(parseItemTdkContent({ title: 'b' })?.title).toBe('b')
  })

  it('normalizes pics string for seo image list', () => {
    expect(normalizeProductPics('https://cdn.example.com/a.jpg')).toEqual([
      'https://cdn.example.com/a.jpg',
    ])
  })

  it('builds product json-ld', () => {
    const json = buildProductDetailJsonLd({
      name: '滑雪镜',
      description: '轻量防雾',
      images: ['https://cdn.example.com/a.jpg'],
      url: 'https://shop.example.com/products/1',
      sku: '1',
      priceCents: 19900,
      inStock: true,
    })
    expect(json['@type']).toBe('Product')
    expect((json.offers as any).price).toBe('199.00')
    expect((json.offers as any).availability).toContain('InStock')
  })

  it('resolves absolute image urls', () => {
    expect(toAbsoluteUrl('/img/a.jpg', 'https://shop.example.com')).toBe(
      'https://shop.example.com/img/a.jpg'
    )
  })

  it('uses presale stock for seo availability', () => {
    const inStock = resolveProductInStockForSeo({
      item_id: '2',
      nospec: 1,
      store: 99,
      presale: { is_presale: true, presale_type: 'full', presale_stock: 0 },
    } as any)
    expect(inStock).toBe(false)
  })
})