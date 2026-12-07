/**
 * 门店 API 客户端
 *
 * 职责：封装门店/自提点相关的 HTTP 请求
 */

export interface IStoreListParams {
  province?: string
  city?: string
  lat?: number
  lng?: number
  page?: number
  page_size?: number
}

export interface IStoreItem {
  store_id: string
  store_name: string
  address: string
  telephone: string
  province?: string
  city?: string
  district?: string
  lat?: number
  lng?: number
}

/** 附近门店列表查询参数（对齐小程序 subpages/store/nearby-list） */
export interface INearbyStoreListParams {
  page?: number
  pageSize?: number
  search_type?: number
  type?: number
  sort_type?: number
  lat?: number
  lng?: number
  name?: string
  province?: string
  city?: string
  area?: string
  distributor_category_id?: string | number
  bind?: number
  exclude_distributor_id?: string | number
}

/** 附近门店列表项（/wxapp/distributor/list） */
export interface INearbyStoreItem {
  distributor_id: string
  store_name: string
  store_address?: string
  mobile?: string
  hour?: string
  lat?: number | string
  lng?: number | string
  distance?: number | string
  show_mobile?: string
  show_salesperson?: string
  fixed_salesperson_qrcode_url?: string
  work_qrcode?: string
  salesperson_name?: string
  salesperson_avatar?: string
  isBinddingShop?: boolean
  [key: string]: unknown
}

export interface INearbyStoreListResponse {
  list?: INearbyStoreItem[]
  total_count?: number
  background_url?: string
}

export interface IStoreCategory {
  category_id: string
  category_name: string
  [key: string]: unknown
}

export class StoreApiClient {
  private $api: any

  constructor() {}

  private get http() {
    if (!this.$api) {
      const nuxtApp = useNuxtApp()
      this.$api = nuxtApp.$api
    }
    return this.$api
  }

  /**
   * 获取门店/自提点列表
   */
  async getStoreList(params?: IStoreListParams) {
    return this.http('/wxapp/store/list', {
      method: 'GET',
      params,
    })
  }

  /**
   * 获取附近门店列表（小程序 subpages/store/nearby-list 同款接口）
   */
  async getNearbyStoreList(params?: INearbyStoreListParams): Promise<INearbyStoreListResponse> {
    return this.http('/wxapp/distributor/list', {
      method: 'GET',
      params,
      skipDistributorId: true,
    })
  }

  /**
   * 获取门店分类列表
   */
  async getStoreCategoryList(): Promise<{ list?: IStoreCategory[] }> {
    return this.http('/wxapp/distributor/category/list', {
      method: 'GET',
      skipDistributorId: true,
    })
  }

  /**
   * 获取协议内容（隐私政策、销售条款等）
   */
  async getProtocol(type: string): Promise<{ content: string; title: string }> {
    return this.http('/wxapp/shops/protocol', {
      method: 'GET',
      params: { type },
    })
  }
}

export const storeApiClient = new StoreApiClient()
