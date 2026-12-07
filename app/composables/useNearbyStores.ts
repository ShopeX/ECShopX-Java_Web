/**
 * useNearbyStores Composable
 *
 * 职责：附近门店列表的数据获取与状态管理，逻辑对齐小程序
 * subpages/store/nearby-list：分页加载、distributor_id 去重、
 * 登录态专属门店置顶、请求竞态防护、浏览器定位（失败降级省市区筛选）。
 */

import { computed, ref } from 'vue'
import {
  storeApiClient,
  type INearbyStoreItem,
  type IStoreCategory,
} from '~/infrastructure/http/clients'
import { useAuth } from '~/composables/useAuth'
import { normalizeNearbyStoreRegionParams } from '~/utils/nearbyStoreRegionParams'

const PAGE_SIZE = 10

interface IGeoLocation {
  lat: number
  lng: number
}

export type NearbyStoresGeolocationResult =
  | { ok: true }
  | { ok: false; reason: 'unsupported' | 'denied' | 'timeout' | 'unknown' }

/** 按 distributor_id 去重，保留先出现的项 */
function uniqByDistributor(rows: INearbyStoreItem[]): INearbyStoreItem[] {
  const seen = new Set<string>()
  return rows.filter((row) => {
    const id = row?.distributor_id
    if (id == null || id === '') return true
    if (seen.has(String(id))) return false
    seen.add(String(id))
    return true
  })
}

/** 追加合并去重：翻页时避免接口重复返回同一门店 */
function mergeUniqueAppend(
  baseList: INearbyStoreItem[],
  incoming: INearbyStoreItem[]
): INearbyStoreItem[] {
  const seen = new Set<string>()
  for (const row of baseList) {
    const id = row?.distributor_id
    if (id != null && id !== '') seen.add(String(id))
  }
  const out = [...baseList]
  for (const row of incoming) {
    const id = row?.distributor_id
    if (id != null && id !== '') {
      if (seen.has(String(id))) continue
      seen.add(String(id))
    }
    out.push(row)
  }
  return out
}

export function useNearbyStores() {
  const stores = ref<INearbyStoreItem[]>([])
  const categoryList = ref<IStoreCategory[]>([])
  const loading = ref(false)
  const loadingMore = ref(false)
  const hasLoaded = ref(false)
  const errorMessage = ref('')
  const backgroundUrl = ref('')
  const total = ref(0)
  const page = ref(1)

  const keyword = ref('')
  const selectedProvince = ref('')
  const selectedCity = ref('')
  const selectedDistrict = ref('')
  const selectedCategoryId = ref<string | null>(null)
  const currentLocation = ref<IGeoLocation | null>(null)
  const locationDenied = ref(false)
  /** 专属门店 ID：普通列表用 exclude_distributor_id 排除（与小程序一致） */
  const excludeBindingDistributorId = ref<string | null>(null)

  /** 请求代次：筛选/刷新时递增，丢弃过期响应 */
  let fetchGeneration = 0

  const { isLoggedIn } = useAuth()

  const hasMore = computed(() => stores.value.length < total.value)
  const isEmpty = computed(
    () => hasLoaded.value && stores.value.length === 0 && !errorMessage.value
  )

  const buildParams = (pageIndex: number, extraParams: Record<string, unknown> = {}) => {
    const params: Record<string, unknown> = {
      page: pageIndex,
      pageSize: PAGE_SIZE,
      search_type: 2,
      type: 1,
      sort_type: 1,
      ...extraParams,
    }

    if (currentLocation.value?.lat && currentLocation.value?.lng) {
      params.lat = currentLocation.value.lat
      params.lng = currentLocation.value.lng
    }
    if (keyword.value) {
      params.name = keyword.value
    }
    const regionParams = normalizeNearbyStoreRegionParams(
      selectedProvince.value,
      selectedCity.value,
      selectedDistrict.value
    )
    Object.assign(params, regionParams)
    if (selectedCategoryId.value) {
      params.distributor_category_id = selectedCategoryId.value
    }

    return params
  }

  const fetchPage = async (pageIndex: number) => {
    const generation = fetchGeneration

    let binddingShop: INearbyStoreItem | null = null

    // 第一页且已登录时，先查专属门店（bind=1），再从普通列表中排除它
    if (pageIndex === 1 && isLoggedIn.value) {
      excludeBindingDistributorId.value = null
      try {
        const binddingResponse = await storeApiClient.getNearbyStoreList(
          buildParams(pageIndex, { bind: 1 })
        )
        if (generation !== fetchGeneration) return
        if (binddingResponse?.list?.length) {
          binddingShop = { ...binddingResponse.list[0]!, isBinddingShop: true }
          excludeBindingDistributorId.value = String(binddingShop.distributor_id)
        }
      } catch (error) {
        // 专属门店查询失败不影响普通列表
        console.error('fetch bindding shop error:', error)
      }
    }

    const excludeExtra = excludeBindingDistributorId.value
      ? { exclude_distributor_id: excludeBindingDistributorId.value }
      : {}

    const response = await storeApiClient.getNearbyStoreList(
      buildParams(pageIndex, excludeExtra)
    )
    if (generation !== fetchGeneration) return

    const list = Array.isArray(response?.list) ? response.list : []
    total.value = (response?.total_count || 0) + (binddingShop ? 1 : 0)

    if (pageIndex === 1) {
      backgroundUrl.value = response?.background_url || ''
      const merged = binddingShop ? [binddingShop, ...list] : list
      stores.value = uniqByDistributor(merged)
    } else {
      stores.value = mergeUniqueAppend(stores.value, list)
    }
    page.value = pageIndex
  }

  const load = async () => {
    if (loading.value) return
    loading.value = true
    errorMessage.value = ''
    try {
      await fetchPage(1)
    } catch (error) {
      console.error('获取附近门店列表失败:', error)
      if (stores.value.length === 0) {
        stores.value = []
        errorMessage.value = '94b8ee71.3b5597'
      }
    } finally {
      loading.value = false
      hasLoaded.value = true
    }
  }

  const loadMore = async () => {
    if (loading.value || loadingMore.value || !hasMore.value) return
    loadingMore.value = true
    try {
      await fetchPage(page.value + 1)
    } catch (error) {
      console.error('加载更多门店失败:', error)
    } finally {
      loadingMore.value = false
    }
  }

  /** 筛选条件变化或手动刷新：作废在途请求并回到第一页 */
  const refresh = () => {
    fetchGeneration += 1
    stores.value = []
    total.value = 0
    page.value = 1
    excludeBindingDistributorId.value = null
    errorMessage.value = ''
    void load()
  }

  const loadCategoryList = async () => {
    try {
      const response = await storeApiClient.getStoreCategoryList()
      categoryList.value = Array.isArray(response?.list) ? response.list : []
    } catch (error) {
      console.error('获取门店分类失败:', error)
    }
  }

  /** 浏览器定位；失败/拒绝/不支持时降级为省市区筛选 */
  const requestGeolocation = (): Promise<NearbyStoresGeolocationResult> => {
    return new Promise((resolve) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        locationDenied.value = true
        resolve({ ok: false, reason: 'unsupported' })
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          currentLocation.value = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          locationDenied.value = false
          resolve({ ok: true })
        },
        (error) => {
          locationDenied.value = true
          if (error?.code === error.PERMISSION_DENIED) {
            resolve({ ok: false, reason: 'denied' })
            return
          }
          if (error?.code === error.TIMEOUT) {
            resolve({ ok: false, reason: 'timeout' })
            return
          }
          resolve({ ok: false, reason: 'unknown' })
        },
        { timeout: 8000, maximumAge: 0, enableHighAccuracy: false }
      )
    })
  }

  const setRegion = (province: string, city: string, district: string) => {
    selectedProvince.value = province
    selectedCity.value = city
    selectedDistrict.value = district
  }

  return {
    stores,
    categoryList,
    loading,
    loadingMore,
    hasLoaded,
    errorMessage,
    backgroundUrl,
    total,
    page,
    keyword,
    selectedProvince,
    selectedCity,
    selectedDistrict,
    selectedCategoryId,
    currentLocation,
    locationDenied,
    hasMore,
    isEmpty,
    load,
    loadMore,
    refresh,
    loadCategoryList,
    requestGeolocation,
    setRegion,
  }
}
