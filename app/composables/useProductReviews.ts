import { ref } from 'vue'

export interface ProductReviewItem {
  id: string
  userName: string
  content: string
  photos: string[]
  rateType: 'good' | 'neutral' | 'bad'
  createdTime: string
}

export function useProductReviews(_itemId: string) {
  const reviews = ref<ProductReviewItem[]>([])
  const total = ref(0)
  const loading = ref(false)
  const loaded = ref(false)

  /** 评价接口暂未对接，固定展示空态 */
  const loadReviews = async () => {
    if (import.meta.server) {
      return
    }

    reviews.value = []
    total.value = 0
    loaded.value = true
    loading.value = false
  }

  return {
    reviews,
    total,
    loading,
    loaded,
    loadReviews,
  }
}
