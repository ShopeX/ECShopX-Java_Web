/**
 * 结算业务组合式函数
 *
 * 职责：
 * - 管理结算页面状态和业务逻辑
 * - 封装订单计算、创建等业务规则
 * - 提供统一的 API 给视图层
 *
 * 架构：方案 2（简化架构 - 无 Store）
 * - 不需要跨组件共享状态（结算页面是单页面流程）
 * - 不需要持久化（订单创建后跳转到支付页面）
 * - 有复杂的业务逻辑（需要 Composable）
 */

import {
  orderApiClient,
  addressApiClient,
  couponApiClient,
  storeApiClient,
} from '~/infrastructure/http/clients'
import type { ProductRecommendation } from '~/components/BCProductRecommendations/types'
import { getBusinessMode } from '~/composables/useTemplate'
import { resolveDistributorId } from '~/utils/resolveDistributorId'
import {
  hasMultipleCheckoutStores,
  resolveSelectedCheckoutStoreId,
} from '~/utils/checkoutStoreSelection'
import {
  OrderTransformer,
  type IOrderCalculateModel,
  type IAddressModel,
  type ICouponModel,
} from '~/infrastructure/transformers'
import { useCart } from './useCart'
import { useRegion } from './useRegion'
import { MoneyValueObject } from '~/shared/value-objects'
import type {
  ICalculateOrderRecommendItem,
  ICalculateOrderRequest,
  ICreateOrderRequest,
} from '~/infrastructure/http/clients/OrderApiClient'
import type { IStoreItem } from '~/infrastructure/http/clients/StoreApiClient'
import { HttpStatus } from '~/types/http'
import {
  normalizeRecommendationItemIds,
  resolveRecommendationMainItemId,
} from '~/utils/normalizeRecommendationItemIds'
import { getMemberTaskShareParams } from '~/utils/memberTaskShare'
import {
  checkoutPayableLabelKey,
  isPresaleDepositCheckout,
  parseCheckoutPresale,
  resolveOrderPaymentFeeFen,
  resolvePresalePayableCents,
} from '~/utils/orderPresale'
import { prependPresaleMarketingTag } from '~/utils/productPresale'
import type { ICheckoutPresaleView } from '~/types/api/presale'

interface ICheckoutCalculateParams {
  distributor_id: string
  cart_type: string
  order_type: string
  receipt_type: ICheckoutForm['receiptType']
  not_use_coupon: number
  point_use: number
  receiver_name?: string
  receiver_mobile?: string
  receiver_state?: string
  receiver_city?: string
  receiver_district?: string
  receiver_address?: string
  pickup_location?: string
  coupon_discount?: string
  recommend_item_id?: ICalculateOrderRecommendItem[]
}

export interface IPickupStore {
  id: string
  name: string
  address: string
  phone: string
}

export interface ICheckoutForm {
  // 配送方式
  receiptType: 'logistics' | 'express' | 'ziti' | 'merchant'
  // 地址信息
  selectedAddressId?: string
  // 自提信息
  pickupName: string
  pickupPhone: string
  pickupProvince: string
  pickupCity: string
  selectedStoreId?: string
  // 优惠券
  couponCode?: string
  notUseCoupon: boolean
  // 积分
  usePoint: boolean
  pointUse: number
  useFullPoint: boolean
  // 发票
  needInvoice: boolean
  invoiceType?: 'individual' | 'enterprise'
  invoiceContent?: any
}

export function useCheckout() {
  const { t } = useI18n()
  const route = useRoute()
  const toast = useToastMessage()
  const { cartUI, items, loadCart } = useCart()

  // 状态
  const loading = ref(false)
  const initialAddressesLoading = ref(true)
  const calculating = ref(false)
  const error = ref<string | null>(null)

  // 地址列表
  const addresses = ref<IAddressModel[]>([])
  const selectedAddress = ref<IAddressModel | null>(null)

  // 优惠券列表
  const coupons = ref<ICouponModel[]>([])
  const selectedCoupon = ref<ICouponModel | null>(null)

  // 门店/自提点
  const stores = ref<IPickupStore[]>([])

  const presaleCheckout = ref<ICheckoutPresaleView>(parseCheckoutPresale(null))
  const presaleAgreed = ref(false)

  /** 算价响应里的预售：仅快递、不可混推；非预售时可重置协议勾选 */
  function applyPresaleFromCalculateResponse(
    response: unknown,
    options?: { resetAgreedWhenNotPresale?: boolean }
  ) {
    presaleCheckout.value = parseCheckoutPresale(response)
    if (presaleCheckout.value.isPresaleCheckout) {
      if (form.value.receiptType !== 'logistics') {
        form.value.receiptType = 'logistics'
      }
      if (checkoutRecommendItems.value.length > 0) {
        checkoutRecommendItems.value = []
      }
    } else if (options?.resetAgreedWhenNotPresale) {
      presaleAgreed.value = false
    }
  }

  const selectedStore = ref<IPickupStore | null>(null)
  const storesLoading = ref(false)

  // 订单计算结果
  const calculateResult = ref<IOrderCalculateModel | null>(null)
  // 结算错误
  const checkoutError = ref<{ code: number; message: string } | null>(null)
  // 结算页推荐匹配主商品（固定为进入结算时的主商品，不含后续加购的推荐品）
  const checkoutRecommendationMainItemIds = ref<number[]>([])
  const checkoutRecommendItems = ref<ICalculateOrderRecommendItem[]>([])
  const removingRecommendationItemId = ref<string | null>(null)

  // 表单数据
  const form = ref<ICheckoutForm>({
    receiptType: 'logistics',
    pickupName: '',
    pickupPhone: '',
    pickupProvince: '',
    pickupCity: '',
    notUseCoupon: true,
    usePoint: false,
    pointUse: 0,
    useFullPoint: false,
    needInvoice: false,
  })

  /*
   * 加载地址列表
   */
  const loadAddresses = async () => {
    try {
      loading.value = true
      initialAddressesLoading.value = true
      const response = await addressApiClient.getAddressList()
      addresses.value = OrderTransformer.toAddressModelList(response)

      // 自动选择默认地址
      const defaultAddress = addresses.value.find((addr) => addr.isDefault)
      if (defaultAddress) {
        selectedAddress.value = defaultAddress
        form.value.selectedAddressId = defaultAddress.id
      } else if (addresses.value.length > 0) {
        const firstAddress = addresses.value[0] as IAddressModel
        selectedAddress.value = firstAddress
        form.value.selectedAddressId = firstAddress.id
      }
    } catch (err: any) {
      error.value = err.message || t('ab027ee5.7d8904')
      throw err
    } finally {
      loading.value = false
      initialAddressesLoading.value = false
    }
  }

  /**
   * 选择地址
   */
  const selectAddress = (addressId: string) => {
    const address = addresses.value.find((addr) => addr.id === addressId)
    if (address) {
      selectedAddress.value = address
      form.value.selectedAddressId = addressId
    }
  }

  /**
   * 加载优惠券列表
   */
  const loadCoupons = async () => {
    try {
      // 如果有订单计算结果，使用订单总金额作为参数
      const totalFee = calculateResult.value?.totalFee || cartUI.value.selectedAmount
      const response = await couponApiClient.getCouponList({
        total_fee: Math.round(totalFee * 100), // 转为分
      })
      coupons.value = OrderTransformer.toCouponModelList(response)
    } catch (err: any) {
      console.error('加载优惠券列表失败:', err)
      // 优惠券加载失败不影响主流程
    }
  }

  /**
   * 选择优惠券
   */
  const selectCoupon = (coupon: ICouponModel) => {
    selectedCoupon.value = coupon
    form.value.couponCode = coupon.couponCode
    form.value.notUseCoupon = false
    // 重新计算订单金额
    calculateOrderAmount()
  }

  /**
   * 取消选择优惠券
   */
  const unselectCoupon = () => {
    selectedCoupon.value = null
    form.value.couponCode = undefined
    form.value.notUseCoupon = true
    // 重新计算订单金额
    calculateOrderAmount()
  }

  /**
   * 查询门店列表
   * 接口按省/市名称筛选（与小程序自提列表一致），表单存的是区域 id，需先转成 label
   */
  const searchStores = async () => {
    try {
      storesLoading.value = true
      const { regionData, loadRegionData } = useRegion()
      await loadRegionData()

      const provinceItem = regionData.value.find(
        (item) => String(item.id) === String(form.value.pickupProvince)
      )
      const cityItem = provinceItem?.children?.find(
        (item) => String(item.id) === String(form.value.pickupCity)
      )

      const response = await storeApiClient.getStoreList({
        province: provinceItem?.label || undefined,
        city: cityItem?.label || undefined,
      })

      const rawList = Array.isArray(response) ? response : (response?.list || response?.data || [])
      stores.value = rawList.map((item: IStoreItem) => ({
        id: item.store_id,
        name: item.store_name,
        address: item.address,
        phone: item.telephone,
      }))

      // 自动选中第一个
      if (stores.value.length > 0 && !selectedStore.value) {
        selectStore(stores.value[0]!.id)
      }
    } catch (err: any) {
      console.error('查询门店失败:', err)
      stores.value = []
    } finally {
      storesLoading.value = false
    }
  }

  /**
   * 选择门店
   */
  const selectStore = (storeId: string) => {
    const store = stores.value.find((s) => s.id === storeId)
    if (store) {
      selectedStore.value = store
      form.value.selectedStoreId = storeId
    }
  }

  /**
   * 切换积分使用
   */
  const toggleUsePoint = () => {
    form.value.usePoint = !form.value.usePoint
    if (!form.value.usePoint) {
      form.value.pointUse = 0
      form.value.useFullPoint = false
    } else if (form.value.useFullPoint && calculateResult.value) {
      form.value.pointUse = calculateResult.value.maxPoint
    }
    calculateOrderAmount()
  }

  /**
   * 切换全额抵扣
   */
  const toggleUseFullPoint = () => {
    form.value.useFullPoint = !form.value.useFullPoint
    if (form.value.useFullPoint && calculateResult.value) {
      form.value.pointUse = calculateResult.value.maxPoint
    } else {
      form.value.pointUse = 0
    }
    calculateOrderAmount()
  }

  /**
   * 结算类型：cart-购物车结算，fastbuy-立即购买，cxd-导购
   * 只有 cart 模式下，购物车已选项才等于本次结算的商品
   */
  const resolveCheckoutCartType = () => (route.query.mode as string) || 'cart'

  /**
   * 结算店铺 ID：
   * - 购物车结算：必须用已选商品所属店铺（BBC 非自营不能再落到 0）
   * - fastbuy / 其他：优先路由 shopid / distributor_id（立即购买从 PDP 带入）
   * - 再尝试已选商品店铺，最后回退 resolveDistributorId
   */
  const resolveCheckoutDistributorId = (): string => {
    const cartType = resolveCheckoutCartType()
    if (cartType === 'cart') {
      const fromSelected = resolveSelectedCheckoutStoreId(items.value)
      if (fromSelected != null) {
        return fromSelected
      }
    }

    const routeShopId =
      (route.query.shopid as string | undefined) ||
      (route.query.distributor_id as string | undefined)
    if (routeShopId != null && String(routeShopId).trim() !== '') {
      return resolveDistributorId(routeShopId)
    }

    // fastbuy 不会 loadCart，items 可能仍是普通购物袋；仅在能唯一解析时采用
    const fromSelected = resolveSelectedCheckoutStoreId(items.value)
    if (fromSelected != null && fromSelected !== '0') {
      return fromSelected
    }

    return resolveDistributorId()
  }

  /** BBC 购物车结算：多门店已选时拦截 */
  const assertSingleStoreCheckout = (): boolean => {
    if (getBusinessMode() !== 'bbc' || resolveCheckoutCartType() !== 'cart') {
      return true
    }
    if (!hasMultipleCheckoutStores(items.value)) {
      return true
    }
    const message = t('5e601ea3.4616cf')
    toast.show(message)
    checkoutError.value = { code: 0, message }
    return false
  }

  /** 清空上次结算结果，避免 keepalive / 二次进入展示旧商品 */
  const resetCheckoutCalculationState = () => {
    calculateResult.value = null
    checkoutRecommendItems.value = []
    checkoutRecommendationMainItemIds.value = []
    checkoutError.value = null
    error.value = null
  }

  /**
   * 进入结算页时刷新：先同步购物车勾选，再重新算价
   */
  const refreshCheckoutSession = async () => {
    resetCheckoutCalculationState()
    if (resolveCheckoutCartType() === 'cart') {
      await loadCart({ silent: true })
    }
    await calculateOrderAmount()
  }

  const buildCalculateParams = (): ICheckoutCalculateParams => {
    const params: ICheckoutCalculateParams = {
      distributor_id: resolveCheckoutDistributorId(),
      cart_type: resolveCheckoutCartType(),
      order_type: 'normal',
      receipt_type: form.value.receiptType,
      not_use_coupon: form.value.notUseCoupon ? 1 : 0,
      point_use: form.value.usePoint ? form.value.pointUse : 0,
    }

    if (form.value.receiptType === 'logistics' && selectedAddress.value) {
      params.receiver_name = selectedAddress.value.name
      params.receiver_mobile = selectedAddress.value.phone
      params.receiver_state = selectedAddress.value.province
      params.receiver_city = selectedAddress.value.city
      params.receiver_district = selectedAddress.value.district
      params.receiver_address = selectedAddress.value.detail
    }

    if (form.value.receiptType === 'ziti' && selectedStore.value) {
      params.pickup_location = selectedStore.value.id
      params.receiver_name = form.value.pickupName
      params.receiver_mobile = form.value.pickupPhone
    }

    if (!form.value.notUseCoupon && form.value.couponCode) {
      params.coupon_discount = form.value.couponCode
    }

    if (checkoutRecommendItems.value.length > 0) {
      params.recommend_item_id = checkoutRecommendItems.value
    }

    return params
  }

  function upsertCheckoutRecommendItem(itemId: number, num: number) {
    const existing = checkoutRecommendItems.value.find((item) => item.item_id === itemId)
    if (existing) {
      checkoutRecommendItems.value = checkoutRecommendItems.value.map((item) =>
        item.item_id === itemId ? { ...item, num: item.num + num } : item
      )
      return
    }

    checkoutRecommendItems.value = [...checkoutRecommendItems.value, { item_id: itemId, num }]
  }

  function removeCheckoutRecommendItem(itemId: number) {
    checkoutRecommendItems.value = checkoutRecommendItems.value.filter(
      (item) => item.item_id !== itemId
    )
  }

  function ensureCheckoutRecommendationMainItemIds() {
    if (checkoutRecommendationMainItemIds.value.length > 0) {
      return
    }

    // 仅购物车结算可用「购物车已选项」作为主商品；
    // fastbuy/cxd 结算的商品不在购物车里，必须取结算结果，否则会按无关商品匹配推荐
    if (resolveCheckoutCartType() === 'cart') {
      const fromCart = normalizeRecommendationItemIds(
        items.value.filter((item) => item.selected).map(resolveRecommendationMainItemId)
      )
      if (fromCart.length > 0) {
        checkoutRecommendationMainItemIds.value = fromCart
        return
      }
    }

    const calcItems = calculateResult.value?.items || []
    const fromCheckout = normalizeRecommendationItemIds(
      calcItems
        .filter((item) => !item.isCheckoutRecommendation)
        .map(resolveRecommendationMainItemId)
    )
    if (fromCheckout.length > 0) {
      checkoutRecommendationMainItemIds.value = fromCheckout
    }
  }

  /**
   * 计算订单金额
   */
  const calculateOrderAmount = async () => {
    try {
      calculating.value = true
      error.value = null

      if (!assertSingleStoreCheckout()) {
        calculateResult.value = null
        return
      }

      const params = buildCalculateParams()

      const response = await orderApiClient.calculateOrder(params as ICalculateOrderRequest, {
        skipErrorCodes: [HttpStatus.UNPROCESSABLE_ENTITY],
      })
      applyPresaleFromCalculateResponse(response, { resetAgreedWhenNotPresale: true })
      calculateResult.value = OrderTransformer.toCalculateModel(response)
      // 每次算价后按当前勾选重算推荐主商品，避免沿用上一次结算缓存
      checkoutRecommendationMainItemIds.value = []
      ensureCheckoutRecommendationMainItemIds()

      // 如果开启了积分抵扣，更新最大可用积分
      if (calculateResult.value.isOpenDeductPoint) {
        // 如果选择了全额抵扣，更新积分使用量
        if (form.value.useFullPoint) {
          form.value.pointUse = calculateResult.value.maxPoint
        }
      }
    } catch (err: any) {
      console.error('计算订单金额失败:', err)

      // 拦截 422 错误 (业务逻辑错误，如商品库存不足、无效商品等)
      if (isUnprocessableEntity(err)) {
        checkoutError.value = {
          code: HttpStatus.UNPROCESSABLE_ENTITY,
          message: err.data?.message || err.message || t('ab027ee5.0d5a59'),
        }
      } else {
        error.value = err.message || t('ab027ee5.a4d7e0')
      }
    } finally {
      calculating.value = false
    }
  }

  /**
   * 结算页推荐商品加购
   */
  const addRecommendationToCheckout = async (
    product: ProductRecommendation,
    payload?: { itemId?: string; num?: number; distributorId?: string }
  ) => {
    const recommendItemId = Number(payload?.itemId || product.id)
    const mainItemId = Number(product.matchedMainItemId || 0)
    const num = payload?.num ?? 1

    if (!recommendItemId || !mainItemId) {
      toast.show(t('c23b194b.addInvalid'))
      return false
    }

    const previousRecommendItems = [...checkoutRecommendItems.value]

    try {
      checkoutError.value = null
      upsertCheckoutRecommendItem(recommendItemId, num)

      const params = buildCalculateParams()
      const response = await orderApiClient.calculateOrder(params as ICalculateOrderRequest, {
        skipErrorCodes: [HttpStatus.UNPROCESSABLE_ENTITY],
      })
      applyPresaleFromCalculateResponse(response)

      calculateResult.value = OrderTransformer.toCalculateModel(response)
      ensureCheckoutRecommendationMainItemIds()

      if (calculateResult.value.isOpenDeductPoint && form.value.useFullPoint) {
        form.value.pointUse = calculateResult.value.maxPoint
      }

      await loadCoupons()
      toast.show(t('c23b194b.addSuccess'))
      return true
    } catch (err: any) {
      checkoutRecommendItems.value = previousRecommendItems
      const message = err?.message || err?.data?.message || t('c23b194b.addFailed')
      toast.show(message)
      return false
    }
  }

  /**
   * 结算页移除已加购的推荐商品
   */
  const removeRecommendationFromCheckout = async (recommendItemId: string) => {
    const normalizedRecommendItemId = Number(recommendItemId)

    if (!Number.isFinite(normalizedRecommendItemId) || normalizedRecommendItemId <= 0) {
      toast.show(t('c23b194b.addInvalid'))
      return false
    }

    if (removingRecommendationItemId.value) {
      return false
    }

    const previousRecommendItems = [...checkoutRecommendItems.value]

    try {
      removingRecommendationItemId.value = String(recommendItemId)
      checkoutError.value = null
      removeCheckoutRecommendItem(normalizedRecommendItemId)

      const params = buildCalculateParams()
      const response = await orderApiClient.calculateOrder(params as ICalculateOrderRequest, {
        skipErrorCodes: [HttpStatus.UNPROCESSABLE_ENTITY],
      })
      applyPresaleFromCalculateResponse(response)

      calculateResult.value = OrderTransformer.toCalculateModel(response)

      if (calculateResult.value.isOpenDeductPoint && form.value.useFullPoint) {
        form.value.pointUse = calculateResult.value.maxPoint
      }

      await loadCoupons()
      return true
    } catch (err: any) {
      checkoutRecommendItems.value = previousRecommendItems

      const message = err?.message || err?.data?.message || t('5e601ea3.acf066')
      toast.show(message)
      return false
    } finally {
      removingRecommendationItemId.value = null
    }
  }

  /**
   * 创建订单
   */
  const createOrder = async (
    payType: string
  ): Promise<{ success: boolean; orderId?: string; payFeeFen?: number; error?: string }> => {
    if (!selectedAddress.value && form.value.receiptType === 'logistics') {
      return { success: false, error: t('ab027ee5.4a0460') }
    }

    if (!assertSingleStoreCheckout()) {
      return { success: false, error: t('5e601ea3.4616cf') }
    }

    if (
      presaleCheckout.value.isPresaleCheckout &&
      presaleCheckout.value.presaleAgreedRequired &&
      !presaleAgreed.value
    ) {
      return { success: false, error: t('ecx10653.checkoutAgreeRequired') }
    }

    try {
      loading.value = true
      error.value = null
      checkoutError.value = null

      // 构建创建订单参数
      const params: ICreateOrderRequest = {
        distributor_id: resolveCheckoutDistributorId(),
        cart_type: resolveCheckoutCartType() as any,
        order_type: 'normal',
        receipt_type: presaleCheckout.value.isPresaleCheckout
          ? 'logistics'
          : form.value.receiptType,
        pay_type: payType as any,
        not_use_coupon: form.value.notUseCoupon ? 1 : 0,
        point_use: form.value.usePoint ? form.value.pointUse : 0,
      }

      // 推荐加购商品不会进购物车，必须随下单一起提交，
      // 否则 getFreightFee 算出的金额会与实际创建的订单不一致（漏掉推荐品）
      if (checkoutRecommendItems.value.length > 0) {
        params.recommend_item_id = checkoutRecommendItems.value
      }

      // 快递配送需要地址信息
      if (form.value.receiptType === 'logistics' && selectedAddress.value) {
        params.receiver_name = selectedAddress.value.name
        params.receiver_mobile = selectedAddress.value.phone
        params.receiver_state = selectedAddress.value.province
        params.receiver_city = selectedAddress.value.city
        params.receiver_district = selectedAddress.value.district
        params.receiver_address = selectedAddress.value.detail
      }

      // 自提需要自提点信息
      if (form.value.receiptType === 'ziti' && selectedStore.value) {
        params.pickup_location = selectedStore.value.id
        params.receiver_name = form.value.pickupName
        params.receiver_mobile = form.value.pickupPhone
      }

      // 优惠券
      if (!form.value.notUseCoupon && form.value.couponCode) {
        params.coupon_discount = form.value.couponCode
      }

      // 发票（Apifox 请求参数 invoice_content 为 string，对象需序列化）
      if (form.value.needInvoice && form.value.invoiceType) {
        params.invoice_type = form.value.invoiceType
        const raw = form.value.invoiceContent
        params.invoice_content =
          typeof raw === 'string' ? raw : raw != null ? JSON.stringify(raw) : undefined
      }

      // 分享好友下单：落地页缓存的任务和分享人，随创建订单提交
      const memberTaskShare = getMemberTaskShareParams()
      if (memberTaskShare) {
        params.member_task_id = memberTaskShare.member_task_id
        params.member_task_sharer_user_id = memberTaskShare.member_task_sharer_user_id
      }

      if (presaleCheckout.value.isPresaleCheckout && presaleAgreed.value) {
        params.presale_agreed = 1
      }

      const response = await orderApiClient.createOrder(params, {
        skipErrorCodes: [HttpStatus.UNPROCESSABLE_ENTITY],
      })

      const orderPayload = {
        is_presale: response.is_presale,
        presale_type: response.presale_type,
        pay_fee: response.pay_fee,
        total_fee: response.total_fee,
      }

      return {
        success: true,
        orderId: response.order_id || response.trade_info?.order_id,
        payFeeFen: resolveOrderPaymentFeeFen(orderPayload),
      }
    } catch (err: any) {
      // 同样拦截 422
      if (isUnprocessableEntity(err)) {
        checkoutError.value = {
          code: HttpStatus.UNPROCESSABLE_ENTITY,
          message: err.data?.message || err.message || t('ab027ee5.9d9cf9'),
        }
        return { success: false, error: checkoutError.value.message }
      }

      error.value = err.message || t('ab027ee5.04f73e')
      return { success: false, error: error.value || undefined }
    } finally {
      loading.value = false
    }
  }

  /**
   * 计算商品总价显示
   */
  const itemTotalDisplay = computed(() => {
    if (calculateResult.value) {
      return MoneyValueObject.of(calculateResult.value.itemFeeNew).display
    }
    return '--'
  })

  /**
   * 计算运费显示
   */
  const freightDisplay = computed(() => {
    if (calculateResult.value) {
      if (calculateResult.value.freightFee === 0) {
        return t('ab027ee5.aa2c91')
      }
      return MoneyValueObject.of(calculateResult.value.freightFee).display
    }
    return '--'
  })

  /**
   * 计算优惠显示
   */
  const discountDisplay = computed(() => {
    if (calculateResult.value) {
      return MoneyValueObject.of(calculateResult.value.discountFee).display
    }
    return '--'
  })

  /**
   * 计算总计显示
   */
  const isPresaleDepositCheckoutActive = computed(() =>
    isPresaleDepositCheckout(presaleCheckout.value)
  )

  /** 预售结算：本次应付（底部按钮），仅 `presale_payable_fee`（含 0） */
  const totalDisplay = computed(() => {
    if (!calculateResult.value) return '--'
    const presalePayableCents = resolvePresalePayableCents(presaleCheckout.value)
    if (presalePayableCents != null) {
      return MoneyValueObject.of(presalePayableCents / 100).display
    }
    return MoneyValueObject.of(calculateResult.value.totalFee).display
  })

  /** 价格明细「合计」：预售仍用 `total_fee`（算价模型已分转元） */
  const checkoutSummaryTotalDisplay = computed(() => {
    if (!calculateResult.value) return '--'
    return MoneyValueObject.of(calculateResult.value.totalFee).display
  })

  /**
   * 底部应付文案：与小程序一致，按预售方式 + 支付节点判断
   * （定金 → 应付定金、尾款 → 应付尾款、全款预售 → 应付金额）
   */
  const checkoutTotalLabelKey = computed(() => checkoutPayableLabelKey(presaleCheckout.value))

  /**
   * 计算商品数量
   */
  const itemCount = computed(() => {
    return checkoutItems.value.length
  })

  /**
   * 计算商品总数量
   */
  const totalItemNum = computed(() => {
    if (calculateResult.value) {
      return calculateResult.value.totalItemNum
    }
    return 0
  })

  /**
   * 结算商品列表
   * 若 getFreightFee 商品行未带营销字段，回退购物车已映射的 marketingTags（对齐购物袋展示）
   */
  const checkoutItems = computed(() => {
    const calcItems = calculateResult.value?.items || []
    const cartItems = cartUI.value?.items || []
    const presaleCtx = presaleCheckout.value.isPresaleCheckout
      ? {
        is_presale: true,
        presale_type: presaleCheckout.value.presaleMode,
      }
      : null

    return calcItems.map((item) => {
      const cartItem = cartItems.find(
        (cart) =>
          String(cart.productId) === String(item.productId) || String(cart.id) === String(item.id)
      )

      const needsMarketingTags = !item.marketingTags?.length && !!cartItem?.marketingTags?.length
      const needsGoodsId =
        !!cartItem?.goodsId &&
        cartItem.goodsId !== item.productId &&
        (!item.goodsId || item.goodsId === item.productId)

      let marketingTags = needsMarketingTags
        ? cartItem!.marketingTags
        : item.marketingTags

      if (presaleCtx) {
        marketingTags = prependPresaleMarketingTag(marketingTags || [], presaleCtx)
      }

      if (!needsMarketingTags && !needsGoodsId && !presaleCtx) {
        return item
      }

      return {
        ...item,
        ...(marketingTags?.length ? { marketingTags } : {}),
        ...(needsGoodsId ? { goodsId: cartItem!.goodsId } : {}),
      }
    })
  })

  return {
    // 状态
    loading: readonly(loading),
    initialAddressesLoading: readonly(initialAddressesLoading),
    calculating: readonly(calculating),
    error: readonly(error),
    checkoutError: readonly(checkoutError),
    storesLoading: readonly(storesLoading),

    // 数据
    addresses: readonly(addresses),
    selectedAddress: readonly(selectedAddress),
    coupons: readonly(coupons),
    selectedCoupon: readonly(selectedCoupon),
    stores: readonly(stores),
    selectedStore: readonly(selectedStore),
    calculateResult: readonly(calculateResult),
    checkoutItems,
    checkoutRecommendationMainItemIds: readonly(checkoutRecommendationMainItemIds),
    removingRecommendationItemId: readonly(removingRecommendationItemId),
    form,

    // 计算属性
    itemTotalDisplay,
    freightDisplay,
    discountDisplay,
    totalDisplay,
    checkoutSummaryTotalDisplay,
    checkoutTotalLabelKey,
    presaleCheckout: readonly(presaleCheckout),
    presaleAgreed,
    isPresaleDepositCheckoutActive,
    itemCount,
    totalItemNum,

    // 方法
    loadAddresses,
    selectAddress,
    loadCoupons,
    selectCoupon,
    unselectCoupon,
    searchStores,
    selectStore,
    toggleUsePoint,
    toggleUseFullPoint,
    calculateOrderAmount,
    refreshCheckoutSession,
    resetCheckoutCalculationState,
    addRecommendationToCheckout,
    removeRecommendationFromCheckout,
    createOrder,
    resolveCheckoutDistributorId,
  }
}

/**
 * 判断是否为 422 错误
 */
function isUnprocessableEntity(err: any): boolean {
  // code: 业务错误码 (from createBusinessError)
  // status: HTTP 状态码 (from createHttpError)
  return (
    err.code === HttpStatus.UNPROCESSABLE_ENTITY || err.status === HttpStatus.UNPROCESSABLE_ENTITY
  )
}
