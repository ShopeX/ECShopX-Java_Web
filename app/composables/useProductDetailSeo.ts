import type { Ref } from 'vue'
import type { IItem } from '~/types/api/item'
import {
  buildProductDetailJsonLd,
  normalizeProductPics,
  resolveItemRecordId,
  resolveProductInStockForSeo,
  resolveProductSeoCopy,
  toAbsoluteUrl,
} from '~/utils/productDetailSeo'
import { logger } from '~/utils/log'

type MaybeRef<T> = T | Ref<T>

function unrefValue<T>(value: MaybeRef<T>): T {
  return isRef(value) ? value.value : value
}

/**
 * 商品详情页 SEO：TDK、canonical、Open Graph、Product JSON-LD（SSR 与首屏一致）
 */
export function useProductDetailSeo(options: {
  itemId: string
  rawProduct: Ref<IItem | null | undefined>
  descriptionFallback: MaybeRef<string>
  shopIdQuery?: Ref<string | undefined>
  currencyCode?: MaybeRef<string>
}) {
  const localePath = useLocalePath()
  const requestURL = useRequestURL()

  const canonicalPath = computed(() => {
    const base = localePath(`/products/${options.itemId}`)
    const shopId = options.shopIdQuery?.value
    if (shopId) {
      return `${base}?shopid=${encodeURIComponent(shopId)}`
    }
    return base
  })

  const canonicalUrl = computed(() => new URL(canonicalPath.value, requestURL.origin).href)

  const seoCopy = computed(() => {
    try {
      const data = options.rawProduct.value
      if (!resolveItemRecordId(data)) return null
      return resolveProductSeoCopy(data!, unrefValue(options.descriptionFallback))
    } catch (error) {
      logger.warn('[useProductDetailSeo] resolve seo copy failed', error)
      return null
    }
  })

  const ogImage = computed(() => {
    if (!seoCopy.value?.image) return ''
    return toAbsoluteUrl(seoCopy.value.image, requestURL.origin)
  })

  useSeoMeta({
    title: () => seoCopy.value?.pageTitle ?? '',
    description: () => seoCopy.value?.description ?? '',
    keywords: () => seoCopy.value?.keywords ?? '',
    ogTitle: () => seoCopy.value?.productName ?? '',
    ogDescription: () => seoCopy.value?.description ?? '',
    ogType: 'website',
    ogUrl: () => canonicalUrl.value,
    ogImage: () => ogImage.value,
    twitterCard: 'summary_large_image',
    twitterTitle: () => seoCopy.value?.productName ?? '',
    twitterDescription: () => seoCopy.value?.description ?? '',
    twitterImage: () => ogImage.value,
    robots: () => (seoCopy.value ? 'index,follow' : 'noindex,nofollow'),
  })

  const jsonLd = computed(() => {
    try {
      const data = options.rawProduct.value
      const itemId = resolveItemRecordId(data)
      if (!data || !itemId || !seoCopy.value) return ''

      const images = normalizeProductPics(data.pics)
        .map((pic) => toAbsoluteUrl(pic, requestURL.origin))
        .filter(Boolean)

      const priceCents =
        typeof data.activity_price === 'number' && data.activity_price > 0
          ? data.activity_price
          : Number(data.price) || 0

      return JSON.stringify(
        buildProductDetailJsonLd({
          name: seoCopy.value.productName,
          description: seoCopy.value.description,
          images: images.length ? images : ogImage.value ? [ogImage.value] : [],
          url: canonicalUrl.value,
          sku: itemId,
          priceCents,
          currency: unrefValue(options.currencyCode ?? 'CNY'),
          inStock: resolveProductInStockForSeo(data),
        })
      )
    } catch (error) {
      logger.warn('[useProductDetailSeo] json-ld build failed', error)
      return ''
    }
  })

  useHead(() => ({
    link: [{ rel: 'canonical', href: canonicalUrl.value }],
    script: jsonLd.value
      ? [
          {
            key: 'product-detail-jsonld',
            type: 'application/ld+json',
            innerHTML: jsonLd.value,
          },
        ]
      : [],
  }))
}