import { ref, computed } from 'vue'
import { couponApiClient } from '~/infrastructure/http/clients/CouponApiClient'
import {
  UserCardTransformer,
  type IUserCardModel,
} from '~/infrastructure/transformers/userCardTransformer'

/**
 * 用户优惠券 Composable
 */
export function useUserCoupons() {
  const coupons = ref<IUserCardModel[]>([])
  const loading = ref(false)
  const error = ref<any>(null)

  const availableList = computed(() => coupons.value.filter((c: IUserCardModel) => c.usable))
  const unavailableList = computed(() => coupons.value.filter((c: IUserCardModel) => !c.usable))

  const fetchCoupons = async () => {
    loading.value = true
    error.value = null
    try {
      const allCoupons: IUserCardModel[] = []
      const pageSize = 50
      let page = 1
      while (true) {
        // The wallet includes every shop and status; checkout uses its own filtered query.
        const response = await couponApiClient.getUserCardList({
          scope_type: 'all',
          status: 'all',
          page,
          pageSize,
        })
        const data = response?.data || response
        const list = UserCardTransformer.toUserCardList(data)
        allCoupons.push(...list)
        const total = Number(data?.total_count)
        if (
          list.length === 0 ||
          (Number.isFinite(total) ? allCoupons.length >= total : list.length < pageSize)
        ) {
          break
        }
        page += 1
      }
      coupons.value = allCoupons
    } catch (err) {
      error.value = err
      console.error('获取优惠券列表失败:', err)
    } finally {
      loading.value = false
    }
  }

  return {
    coupons,
    availableList,
    unavailableList,
    loading,
    error,
    fetchCoupons,
  }
}
