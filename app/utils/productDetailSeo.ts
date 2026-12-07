import type { IItem, IItemTdkContent } from '~/types/api/item'
import { resolveItemDescription } from '~/utils/productDescription'
import { resolveProductPresaleView } from '~/utils/productPresale'
import { resolveProductStock } from '~/utils/productSku'
import type { ProductSkuData } from '~/utils/productSku'

const META_DESCRIPTION_MAX = 160
const SITE_NAME = 'ECSHOPX'

export function resolveItemRecordId(data: IItem | null | undefined): string {
  if (!data) return ''
  const id = data.item_id ?? (data as { itemId?: string | number }).itemId
  if (id == null || id === '') return ''
  return String(id)
}

/** 商详 pics 可能是数组、JSON 字符串或单张 URL */
export function normalizeProductPics(pics: unknown): string[] {
  if (Array.isArray(pics)) {
    return pics.filter((pic): pic is string => typeof pic === 'string' && Boolean(pic))
  }

  if (typeof pics !== 'string' || !pics.trim()) {
    return []
  }

  try {
    const parsed = JSON.parse(pics)
    return Array.isArray(parsed)
      ? parsed.filter((pic): pic is string => typeof pic === 'string' && Boolean(pic))
      : [pics]
  } catch {
    return [pics]
  }
}

export function stripHtmlForMeta(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function truncateMeta(text: string, maxLength = META_DESCRIPTION_MAX): string {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength - 1).trimEnd()}…`
}

export function toAbsoluteUrl(url: string, origin: string): string {
  const trimmed = url?.trim?.() ?? ''
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (trimmed.startsWith('//')) return `https:${trimmed}`
  try {
    return new URL(trimmed, origin).href
  } catch {
    return trimmed
  }
}

export interface ProductSeoCopy {
  /** 商品展示名（JSON-LD / OG 标题兜底） */
  productName: string
  /** 浏览器 title（优先后台 tdk_content.title） */
  pageTitle: string
  description: string
  keywords: string
  image: string
}

function pickNonemptyText(...values: unknown[]): string {
  for (const value of values) {
    const text = typeof value === 'string' ? value.trim() : ''
    if (text) return text
  }
  return ''
}

/** 解析商详 `tdk_content`（JSON 字符串或对象） */
export function parseItemTdkContent(raw: unknown): IItemTdkContent | null {
  if (raw == null || raw === '') return null

  let parsed: unknown = raw
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw)
    } catch {
      return null
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null
  }

  return parsed as IItemTdkContent
}

export function resolveProductSeoCopy(
  data: IItem,
  descriptionFallback: string,
  siteName: string = SITE_NAME
): ProductSeoCopy {
  const tdk = parseItemTdkContent(data.tdk_content)
  const tdkTitle = pickNonemptyText(tdk?.title)
  const tdkDescription = pickNonemptyText(tdk?.mate_description, tdk?.meta_description)
  const tdkKeywords = pickNonemptyText(tdk?.mate_keywords, tdk?.meta_keywords)

  const productName =
    pickNonemptyText(data.itemName, (data as { item_name?: string }).item_name) || siteName
  const pageTitle = tdkTitle || (productName !== siteName ? `${productName} - ${siteName}` : siteName)

  const fallbackDescription = truncateMeta(
    stripHtmlForMeta(resolveItemDescription(data, descriptionFallback))
  )
  const description = tdkDescription
    ? truncateMeta(stripHtmlForMeta(tdkDescription))
    : fallbackDescription

  const image = normalizeProductPics(data.pics)[0] ?? ''

  return {
    productName,
    pageTitle,
    description,
    keywords: tdkKeywords,
    image,
  }
}

export function resolveProductInStockForSeo(data: IItem | ProductSkuData): boolean {
  const sku = data as ProductSkuData
  const presale = resolveProductPresaleView(sku, 'default')
  if (presale.isPresale) {
    return presale.presaleStock != null && presale.presaleStock > 0
  }
  return resolveProductStock(sku, 'default') > 0
}

export function buildProductDetailJsonLd(input: {
  name: string
  description: string
  images: string[]
  url: string
  sku: string
  priceCents: number
  currency?: string
  inStock: boolean
}): Record<string, unknown> {
  const currency = input.currency || 'CNY'
  const price = (Math.max(0, Number(input.priceCents) || 0) / 100).toFixed(2)

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: input.name,
    description: input.description,
    image: input.images,
    sku: input.sku,
    url: input.url,
    offers: {
      '@type': 'Offer',
      url: input.url,
      priceCurrency: currency,
      price,
      availability: input.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  }
}