import { describe, expect, it } from 'vitest'
import {
  buildProductGallerySlides,
  gallerySlideThumbnail,
  resolveProductVideoUrl,
} from './productDetailMedia'

describe('productDetailMedia', () => {
  it('appends video slide when videos url is present', () => {
    const slides = buildProductGallerySlides(
      ['https://cdn.example.com/a.jpg', 'https://cdn.example.com/b.jpg'],
      'https://cdn.example.com/v.mp4'
    )
    expect(slides).toHaveLength(3)
    expect(slides[2]).toEqual({
      type: 'video',
      src: 'https://cdn.example.com/v.mp4',
    })
  })

  it('skips video slide when videos is empty', () => {
    const slides = buildProductGallerySlides(['https://cdn.example.com/a.jpg'], '')
    expect(slides).toHaveLength(1)
    expect(slides[0]?.type).toBe('image')
  })

  it('returns empty thumbnail url for video slides', () => {
    const slide = { type: 'video' as const, src: 'https://cdn.example.com/v.mp4' }
    expect(gallerySlideThumbnail(slide)).toBe('')
  })

  it('trims videos string', () => {
    expect(resolveProductVideoUrl('  https://x/v.mp4  ')).toBe('https://x/v.mp4')
    expect(resolveProductVideoUrl('')).toBe('')
  })
})