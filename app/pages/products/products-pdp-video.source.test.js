import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const detailSource = readFileSync(
  path.resolve(process.cwd(), 'app/pages/products/[id].vue'),
  'utf8'
)

describe('product detail gallery video (ECX-11653)', () => {
  it('builds media slides and renders video as last gallery page', () => {
    expect(detailSource).toContain('buildProductGallerySlides')
    expect(detailSource).toContain('mediaSlides')
    expect(detailSource).toContain('product-gallery-video')
    expect(detailSource).toContain('currentSlide.type === \'video\'')
  })
})