import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const detailSource = readFileSync(
  path.resolve(process.cwd(), 'app/pages/products/[id].vue'),
  'utf8'
)

describe('product detail SEO', () => {
  it('wires SSR product data into useProductDetailSeo', () => {
    expect(detailSource).toContain('useProductDetailSeo')
    expect(detailSource).toContain('rawProduct: rawProductData')
    expect(detailSource).toContain('loadProductWithSSR')
  })

  it('resolves product tdk_content in seo util', () => {
    const seoUtil = readFileSync(
      path.resolve(process.cwd(), 'app/utils/productDetailSeo.ts'),
      'utf8'
    )
    expect(seoUtil).toContain('tdk_content')
    expect(seoUtil).toContain('mate_description')
  })
})