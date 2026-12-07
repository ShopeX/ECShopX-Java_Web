import { normalizeProductPics } from '~/utils/productDetailSeo'

export type ProductGallerySlide =
  | { type: 'image'; src: string }
  | { type: 'video'; src: string }

export function resolveProductVideoUrl(videos: unknown): string {
  if (typeof videos !== 'string') return ''
  return videos.trim()
}

/** 主图轮播：先 pics，有 videos 时末尾追加一页视频 */
export function buildProductGallerySlides(
  pics: unknown,
  videos?: unknown
): ProductGallerySlide[] {
  const images = normalizeProductPics(pics)
  const slides: ProductGallerySlide[] = images.map((src) => ({ type: 'image', src }))

  const videoUrl = resolveProductVideoUrl(videos)
  if (!videoUrl) return slides

  slides.push({ type: 'video', src: videoUrl })
  return slides
}

export function gallerySlideThumbnail(slide: ProductGallerySlide): string {
  return slide.type === 'image' ? slide.src : ''
}

export function isVideoGalleryIndex(slides: ProductGallerySlide[], index: number): boolean {
  return slides[index]?.type === 'video'
}