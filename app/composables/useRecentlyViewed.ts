import { computed, ref } from 'vue'

export interface RecentlyViewedProduct {
  id: string
  name: string
  price: number
  image: string
  viewedAt: number
}

const STORAGE_KEY = 'recently_viewed_products'
const MAX_ITEMS = 50

function readItems(): RecentlyViewedProduct[] {
  if (!import.meta.client) return []

  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function useRecentlyViewed() {
  const items = ref<RecentlyViewedProduct[]>(readItems())

  function persist() {
    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
    }
  }

  function add(product: Omit<RecentlyViewedProduct, 'viewedAt'>) {
    if (!import.meta.client || !product.id || !product.name) return

    items.value = [
      { ...product, id: String(product.id), viewedAt: Date.now() },
      ...items.value.filter((item) => item.id !== String(product.id)),
    ].slice(0, MAX_ITEMS)
    persist()
  }

  function clear() {
    items.value = []
    persist()
  }

  return {
    items: computed(() => items.value),
    add,
    clear,
  }
}
