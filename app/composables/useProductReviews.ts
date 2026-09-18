import { ref } from 'vue'
import { rateApiClient } from '~/infrastructure/http/clients/RateApiClient'
import { logger } from '~/utils/log'

export interface ProductReviewItem {
  id: string
  userName: string
  content: string
  photos: string[]
  rateType: 'good' | 'neutral' | 'bad'
  createdTime: string
}

function parseRatePhotos(record: Record<string, unknown>): string[] {
  if (Array.isArray(record.rate_photos)) {
    return record.rate_photos.map((photo) => String(photo))
  }

  const ratePic = record.rate_pic
  if (typeof ratePic === 'string' && ratePic.trim()) {
    return ratePic.split(',').map((photo) => photo.trim()).filter(Boolean)
  }

  return []
}

function mapStarToRateType(star: unknown): ProductReviewItem['rateType'] {
  const value = Number(star)
  if (!Number.isFinite(value)) return 'good'
  if (value <= 2) return 'bad'
  if (value === 3) return 'neutral'
  return 'good'
}

function normalizeReviewList(response: unknown): ProductReviewItem[] {
  const payload = (response as { list?: unknown[]; data?: { list?: unknown[] } }) ?? {}
  const list = Array.isArray(payload.list)
    ? payload.list
    : Array.isArray(payload.data?.list)
      ? payload.data.list
      : []

  return list
    .map((item, index) => {
      const record = item as Record<string, unknown>
      const rateType = record.rate_type as ProductReviewItem['rateType']
      return {
        id: String(record.rate_id ?? record.id ?? `review-${index}`),
        userName: String(record.username ?? record.user_name ?? ''),
        content: String(record.content ?? record.rate_content ?? ''),
        photos: parseRatePhotos(record),
        rateType:
          rateType === 'neutral' || rateType === 'bad' ? rateType : mapStarToRateType(record.star),
        createdTime: String(record.created_time ?? record.created ?? ''),
      }
    })
    .filter((item) => item.content || item.photos.length > 0)
}

function normalizeReviewTotal(response: unknown, listLength: number): number {
  const payload = response as {
    total_count?: number
    total?: number
    pager?: { total?: number }
    data?: {
      total_count?: number
      total?: number
      pager?: { total?: number }
    }
  }

  const total =
    payload.total_count ??
    payload.data?.total_count ??
    payload.total ??
    payload.pager?.total ??
    payload.data?.total ??
    payload.data?.pager?.total

  return typeof total === 'number' ? total : listLength
}

export function useProductReviews(itemId: string) {
  const reviews = ref<ProductReviewItem[]>([])
  const total = ref(0)
  const loading = ref(false)
  const loaded = ref(false)

  const loadReviews = async (page = '1', pageSize = '10') => {
    if (!itemId || import.meta.server) {
      return
    }

    loading.value = true
    try {
      const response = await rateApiClient.getRateList({
        item_id: itemId,
        page,
        pageSize,
      })
      const list = normalizeReviewList(response)
      reviews.value = list
      total.value = normalizeReviewTotal(response, list.length)
      loaded.value = true
    } catch (error) {
      logger.warn('[product-detail] load reviews failed', error)
      reviews.value = []
      total.value = 0
      loaded.value = true
    } finally {
      loading.value = false
    }
  }

  return {
    reviews,
    total,
    loading,
    loaded,
    loadReviews,
  }
}
