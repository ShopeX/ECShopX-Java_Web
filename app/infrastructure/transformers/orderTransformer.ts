import { MoneyValueObject } from '~/shared/value-objects'
import type { IApiTrackerPullTrace } from '~/types/api/order'
import { isPaidOrder } from '~/utils/orderCancel'
import {
  isPartialDeliveryStatus,
  normalizeDeliveryStatus,
  resolveLeftRefundOnlyNum,
} from '~/utils/orderItemDelivery'
import { prependPresaleMarketingTag } from '~/utils/productPresale'
import { findPresaleNode, parseOrderPresale } from '~/utils/orderPresale'
import { mapPromotionTags, type IMarketingTag } from '~/utils/promotionTags'
import { CouponDisplayTransformer, type ICouponModel } from './couponDisplayTransformer'

/**
 * 订单数据转换器
 *
 * 职责：
 * - API 数据 → 应用模型转换
 * - 数据验证和清洗
 * - 提供默认值处理
 */

export interface ICheckoutItem {
  id: string
  productId: string
  /** SPU / 默认规格 ID，推荐匹配 main_item_ids 使用 */
  goodsId?: string
  productName: string
  productImage: string
  specName: string
  skuNo: string
  style: string
  size: string
  quantity: number
  price: number
  /** 商品划线价（元），大于售价时展示 */
  marketPrice?: number
  subtotal: number
  subtotalDisplay: string
  activityType?: string
  marketingTags?: IMarketingTag[]
  /** 结算页通过推荐加购的商品 */
  isCheckoutRecommendation?: boolean
}

export interface IOrderCalculateModel {
  items: ICheckoutItem[]
  itemFee: number
  itemFeeNew: number
  marketFee: number
  totalItemNum: number
  memberDiscount: number
  couponDiscount: number
  discountFee: number
  promotionDiscount: number
  freightFee: number
  freightType: string
  freightPoint: number
  couponInfo?: {
    id: string
    couponCode: string
    info: string
    discountFee: number
  }
  totalFee: number
  invoiceStatus: number
  point: number
  pointUse: number
  pointFee: number
  userPoint: number
  maxPoint: number
  isOpenDeductPoint: boolean
  deductPointRule: any
  realUsePoint: number
  extraTips?: string
  deliveryTimeList?: string[]
  isRequireSubdistrict: boolean
  isRequireBuilding: boolean
}

export interface IAddressModel {
  id: string
  name: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  isDefault: boolean
  fullAddress: string
}

export class OrderTransformer {
  private static formatMoney(amount: number): string {
    return Number(amount || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  private static extractSkuFields(apiItem: any) {
    const direct = {
      skuNo: String(apiItem.sku_no ?? apiItem.item_no ?? ''),
      style: String(apiItem.spec_style ?? apiItem.style ?? ''),
      size: String(apiItem.spec_size ?? apiItem.size ?? ''),
    }
    if (direct.skuNo || direct.style || direct.size) return direct

    const raw = apiItem.item_spec_desc ?? apiItem.spec_name ?? apiItem.spec_info ?? ''
    if (!raw) return direct

    let text = ''
    let parsed: any = null

    if (typeof raw === 'string') {
      text = raw
      try {
        parsed = JSON.parse(raw)
      } catch {
        parsed = null
      }
    } else if (typeof raw === 'object') {
      parsed = raw
      text = JSON.stringify(raw)
    }

    const result = { ...direct }

    if (parsed && typeof parsed === 'object') {
      const assignByKey = (key: string, val: unknown) => {
        const value = typeof val === 'string' ? val : ''
        if (!value) return
        if (key.includes('款号') || key.toLowerCase().includes('sku'))
          result.skuNo = result.skuNo || value
        if (key.includes('款式') || key.toLowerCase().includes('style'))
          result.style = result.style || value
        if (key.includes('尺寸') || key.toLowerCase().includes('size'))
          result.size = result.size || value
      }

      Object.entries(parsed).forEach(([k, v]) => {
        if (typeof v === 'string') {
          assignByKey(k, v)
          return
        }
        if (v && typeof v === 'object') {
          const value = (v as any).spec_value ?? (v as any).value ?? (v as any).name ?? ''
          const label = (v as any).spec_name ?? k
          assignByKey(String(label), value)
        }
      })
    }

    const match = (label: '款号' | '款式' | '尺寸') =>
      text.match(new RegExp(`${label}\\s*[:：]\\s*([^,，;；|/]+)`))

    result.skuNo = result.skuNo || match('款号')?.[1]?.trim() || ''
    result.style = result.style || match('款式')?.[1]?.trim() || ''
    result.size = result.size || match('尺寸')?.[1]?.trim() || ''

    return result
  }

  private static resolveItemQuantity(apiItem: any): number {
    const rawQuantity =
      apiItem.quantity ??
      apiItem.num ??
      apiItem.buy_num ??
      apiItem.goods_num ??
      apiItem.item_num ??
      apiItem.product_num ??
      0

    return Number(rawQuantity || 0)
  }

  /**
   * 转换结算商品项
   */
  static isCheckoutRecommendationApiItem(apiItem: any): boolean {
    if (!apiItem || typeof apiItem !== 'object') return false

    // getFreightFee 仅推荐商品行返回 is_recommend
    return apiItem.is_recommend === true || apiItem.is_recommend === 1
  }

  static toCheckoutItemModel(apiItem: any): ICheckoutItem {
    const saleCents = Number(apiItem.price || 0)
    const marketCents = Number(apiItem.market_price || 0)
    const quantity = OrderTransformer.resolveItemQuantity(apiItem)
    const discountCents = Number(apiItem.discount_fee)
    const totalFeeCents = Number(apiItem.total_fee)
    const hasAllocation =
      Number.isFinite(discountCents) &&
      discountCents > 0 &&
      Number.isFinite(totalFeeCents) &&
      totalFeeCents >= 0
    const lineCents = hasAllocation ? totalFeeCents : saleCents * quantity
    const unitCents = hasAllocation
      ? quantity > 0
        ? totalFeeCents / quantity
        : totalFeeCents
      : saleCents
    const price = unitCents / 100
    const saleYuan = saleCents / 100
    const marketYuan = marketCents / 100
    // 划线价取更高的原价：优先市场价，否则用分摊前销售价
    const marketPrice = hasAllocation
      ? marketYuan > price
        ? marketYuan
        : saleYuan > price
          ? saleYuan
          : 0
      : marketYuan
    const subtotal = lineCents / 100
    const skuFields = OrderTransformer.extractSkuFields(apiItem)

    return {
      id: String(apiItem.item_id || ''),
      productId: String(apiItem.item_id || ''),
      goodsId: String(
        apiItem.goods_id || apiItem.default_item_id || apiItem.item_id || ''
      ),
      productName: apiItem.item_name || apiItem.title || '',
      productImage: apiItem.item_image || apiItem.pic || '',
      specName: apiItem.spec_name || apiItem.item_spec_desc || apiItem.spec_info || '',
      skuNo: skuFields.skuNo,
      style: skuFields.style,
      size: skuFields.size,
      quantity,
      price,
      marketPrice,
      subtotal,
      subtotalDisplay: MoneyValueObject.of(subtotal).display,
      activityType: apiItem.activity_type ? String(apiItem.activity_type) : undefined,
      marketingTags: prependPresaleMarketingTag(mapPromotionTags(apiItem), apiItem),
      isCheckoutRecommendation: OrderTransformer.isCheckoutRecommendationApiItem(apiItem),
    }
  }

  /**
   * 计算订单金额响应 → 应用模型
   * 对齐 vshop espier-checkout：把 items_promotion 限购挂到对应商品行
   */
  static toCalculateModel(response: any): IOrderCalculateModel {
    const rawItems = Array.isArray(response.items) ? response.items : []
    const itemsPromotion = Array.isArray(response.items_promotion) ? response.items_promotion : []

    const enrichedItems = rawItems.map((apiItem: any) => {
      const itemId = String(apiItem.item_id || '')
      const matchedPromotions = itemsPromotion.filter(
        (promo: any) => String(promo.item_id || '') === itemId
      )
      const cusActivity = matchedPromotions
        .filter((promo: any) => promo.activity_type === 'limited_buy')
        .map((promo: any) => ({
          activity_tag: promo.activity_tag,
          activity_name: promo.activity_name,
          activity_id: promo.activity_id,
          activity_type: promo.activity_type,
          ...(promo.activity_rule || {}),
        }))

      return {
        ...apiItem,
        items_promotion: matchedPromotions,
        cusActivity,
      }
    })

    return {
      items: enrichedItems.map(OrderTransformer.toCheckoutItemModel),
      itemFee: Number(response.item_fee || 0) / 100, // 分转元
      itemFeeNew: Number(response.item_fee_new || 0) / 100,
      marketFee: Number(response.market_fee || 0) / 100,
      totalItemNum: Number(response.totalItemNum || 0),
      memberDiscount: Number(response.member_discount || 0) / 100,
      couponDiscount: Number(response.coupon_discount || 0) / 100,
      discountFee: Number(response.discount_fee || 0) / 100,
      promotionDiscount: Number(response.promotion_discount || 0) / 100,
      freightFee: Number(response.freight_fee || 0) / 100,
      freightType: response.freight_type || '',
      freightPoint: Number(response.freight_point || 0),
      couponInfo: response.coupon_info
        ? {
            id: response.coupon_info.id || '',
            couponCode: response.coupon_info.coupon_code || '',
            info: response.coupon_info.info || '',
            discountFee: Number(response.coupon_info.discount_fee || 0) / 100,
          }
        : undefined,
      totalFee: Number(response.total_fee || 0) / 100,
      invoiceStatus: Number(response.invoice_status || 0),
      point: Number(response.point || 0),
      pointUse: Number(response.point_use || 0),
      pointFee: Number(response.point_fee || 0) / 100,
      userPoint: Number(response.user_point || 0),
      maxPoint: Number(response.max_point || 0),
      isOpenDeductPoint: Boolean(response.is_open_deduct_point),
      deductPointRule: response.deduct_point_rule || {},
      realUsePoint: Number(response.real_use_point || 0),
      extraTips: response.extraTips,
      deliveryTimeList: response.deliveryTimeList || [],
      isRequireSubdistrict: Boolean(response.is_require_subdistrict),
      isRequireBuilding: Boolean(response.is_require_building),
    }
  }

  /**
   * 地址列表响应 → 应用模型列表
   */
  static toAddressModelList(response: any): IAddressModel[] {
    const list = response?.list || []
    return list.map((item: any) => {
      const fullAddress = [item.province, item.city, item.county, item.adrdetail]
        .filter(Boolean)
        .join(' ')

      return {
        id: String(item.address_id || ''),
        name: item.username || '',
        phone: item.telephone || '',
        province: item.province || '',
        city: item.city || '',
        district: item.county || '',
        detail: item.adrdetail || '',
        isDefault: Number(item.is_def || 0) === 1,
        fullAddress,
      }
    })
  }

  /**
   * 优惠券列表响应 → 应用模型列表
   */
  static toCouponModelList(response: any): ICouponModel[] {
    const list = response?.list || []
    return list.map((item: any) => CouponDisplayTransformer.toCouponModel(item))
  }

  /**
   * 获取订单状态文本
   */
  static getOrderStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      pending_payment: '3803dc9a.818d78',
      pending_shipment: '3803dc9a.d8476e',
      shipped: '3803dc9a.4933ca',
      completed: '3803dc9a.fad522',
      cancelled: '3803dc9a.2111cc',
      pending_pickup: '3803dc9a.25d532',
      after_sales: '3803dc9a.a19124',
      pending_review: '3803dc9a.a48b28',
    }
    return statusMap[status] || status
  }

  /**
   * 转换订单商品项（含款号/款式/尺寸，用于订单列表与 Figma 对齐）
   */
  static toOrderItemModel(apiItem: any) {
    const lineTotalPrice = Number(apiItem.total_fee ?? apiItem.price ?? 0) / 100
    const salePrice = Number(apiItem.sale_price ?? 0) / 100
    const quantity = OrderTransformer.resolveItemQuantity(apiItem)
    const leftRefundOnlyNum = resolveLeftRefundOnlyNum({
      ...apiItem,
      quantity,
    })
    // 有 left_refund_only_num 且未返回 left_aftersales_num 时不要回落到 quantity，
    // 否则部分发货未发货行会被误当成可「退货退款」
    const rawLeftAftersales = apiItem.left_aftersales_num
    const leftAftersalesNum =
      rawLeftAftersales != null && rawLeftAftersales !== ''
        ? Number(rawLeftAftersales)
        : leftRefundOnlyNum > 0
          ? 0
          : quantity
    const isEmployeePurchase = apiItem.order_class === 'employee_purchase'
    const displayPrice = isEmployeePurchase && salePrice > 0 ? salePrice : lineTotalPrice

    const deliveryStatus = String(apiItem.delivery_status ?? apiItem.deliveryStatus ?? '')
    const deliveryItemNum = Number(apiItem.delivery_item_num ?? apiItem.deliveryItemNum ?? 0)
    const shipStatus = Number(apiItem.ship_status ?? apiItem.shipStatus ?? 0)

    return {
      detailId: String(apiItem.id || apiItem.item_id || ''),
      itemId: String(apiItem.item_id || ''),
      goodsId: String(
        apiItem.goods_id || apiItem.default_item_id || apiItem.item_id || ''
      ),
      itemName: apiItem.item_name || apiItem.title || '',
      itemImage: apiItem.item_image || apiItem.item_pic || apiItem.pic || '',
      specName: apiItem.spec_name || apiItem.item_spec_desc || apiItem.spec_info || '',
      skuNo: apiItem.sku_no ?? apiItem.item_no ?? '',
      style: apiItem.spec_style ?? apiItem.style ?? '',
      size: apiItem.spec_size ?? apiItem.size ?? '',
      quantity,
      deliveryStatus,
      deliveryItemNum,
      shipStatus,
      leftAftersalesNum,
      leftRefundOnlyNum,
      price: lineTotalPrice,
      salePrice,
      orderClass: apiItem.order_class ?? '',
      displayPrice,
      subtotal: displayPrice * quantity,
      subtotalDisplay: OrderTransformer.formatMoney(displayPrice * quantity),
      // 预售信息在订单级 presaleDetail，挂到行上供标签使用
      marketingTags: prependPresaleMarketingTag(
        mapPromotionTags(apiItem),
        apiItem.presaleDetail ?? apiItem
      ),
    }
  }

  /**
   * 转换订单
   */
  static toOrderModel(apiOrder: any) {
    const presale = parseOrderPresale(apiOrder)
    // 基础信息转换
    const orderId = String(apiOrder.order_id || '')
    const rawTime = apiOrder.create_time || apiOrder.order_time || ''
    const orderTime = OrderTransformer.formatTimestamp(rawTime)
    const totalAmount = Number(apiOrder.total_fee || apiOrder.total_amount || 0) / 100 // 分转元
    const payStatus = String(apiOrder.pay_status ?? apiOrder.payStatus ?? apiOrder.order_status ?? '')
    const isPaid = isPaidOrder({ payStatus })
    const items = (apiOrder.item_infos || apiOrder.items || []).map((item: any) =>
      OrderTransformer.toOrderItemModel({
        ...item,
        order_class: apiOrder.order_class || apiOrder.orderClass || '',
        presaleDetail: apiOrder.presaleDetail ?? apiOrder.presale_detail,
      })
    )
    const orderLeftAftersalesNum = Number(apiOrder.left_aftersales_num ?? NaN)

    // 状态映射逻辑
    let status = apiOrder.status || '' // 兼容旧接口
    const deliveryStatusRaw = String(apiOrder.delivery_status || '0')
    const deliveryStatus = normalizeDeliveryStatus(deliveryStatusRaw)
    const isPartialDelivery = isPartialDeliveryStatus(deliveryStatus)

    if (apiOrder.order_status) {
      // 详情接口：order_status 为大写字符串
      const orderStatusMap: Record<string, string> = {
        DONE: 'completed',
        NOTPAY: 'pending_payment',
        PAYED: 'pending_shipment',
        CANCEL: 'cancelled',
        WAIT_BUYER_CONFIRM: 'shipped',
        WAIT_GROUPS_SUCCESS: 'pending_payment',
        PART_PAYMENT: 'pending_payment',
      }
      status = orderStatusMap[apiOrder.order_status] || status

      if (status === 'pending_shipment') {
        if (['2', 'FINISHED', 'COMPLETED'].includes(deliveryStatus)) {
          status = 'completed'
        } else if (isPartialDelivery) {
          // 对齐 vshop：PARTAIL 仍属 PAYED（待发货语义），按钮另按 isPartialDelivery 处理
          status = 'pending_shipment'
        } else if (['1', 'DONE'].includes(deliveryStatus)) {
          status = 'shipped'
        }
      }
    } else if (apiOrder.pay_status !== undefined) {
      // 列表接口：组合状态字段（数值）
      const payStatus = String(apiOrder.pay_status)
      const cancelStatus = String(apiOrder.cancel_status || '0')

      if (cancelStatus !== '0') {
        status = 'cancelled'
      } else if (payStatus === '0') {
        status = 'pending_payment'
      } else if (isPartialDelivery) {
        // 对齐 vshop PAYED + PARTAIL
        status = 'pending_shipment'
      } else if (deliveryStatus === '0' || deliveryStatus === 'PENDING') {
        status = 'pending_shipment'
      } else if (deliveryStatus === '1' || deliveryStatus === 'DONE') {
        status = 'shipped'
      } else if (deliveryStatus === '2' || deliveryStatus === 'FINISHED' || deliveryStatus === 'COMPLETED') {
        status = 'completed'
      }
    }

    const hasItemAftersalesQuota = items.some(
      (item: any) =>
        Number(item.leftAftersalesNum) > 0 || Number(item.leftRefundOnlyNum) > 0
    )
    // 部分发货时订单级 left_aftersales_num 可能为 0，但仍有 left_refund_only_num / 行级可售后件数
    const hasAftersalesQuota = Number.isFinite(orderLeftAftersalesNum)
      ? orderLeftAftersalesNum > 0 || hasItemAftersalesQuota
      : hasItemAftersalesQuota

    // 对齐 vshop getTradeAction：
    // offline_pay_check_status: 0 待审核; 1 已通过; 2 已拒绝; 9 已取消
    // 凭证待审时订单仍是 NOTPAY，但应隐藏「立即支付/取消」
    // PARTAIL（部分发货）：禁取消、可物流、可售后；确认收货仅 WAIT_BUYER_CONFIRM
    const offlinePayCheckStatus =
      apiOrder.offline_pay_check_status != null && apiOrder.offline_pay_check_status !== ''
        ? String(apiOrder.offline_pay_check_status)
        : ''
    const payType = String(apiOrder.pay_type || apiOrder.payType || '')
    const orderStatusMsg = String(apiOrder.order_status_msg || apiOrder.orderStatusMsg || '')
    // 订单状态码（如 PRESALE_WAIT_DEPOSIT），供需要多语言映射时使用
    const orderStatusDes = String(apiOrder.order_status_des || apiOrder.orderStatusDes || '')
    const isOfflinePendingReview =
      status === 'pending_payment' && offlinePayCheckStatus === '0'
    const isOfflineRejected = status === 'pending_payment' && offlinePayCheckStatus === '2'

    // 预售：待付尾款阶段（order_status=NOTPAY 且 progress.current=tail）
    const isPresaleUnpaid =
      presale.isPresaleOrder && String(apiOrder.order_status || '') === 'NOTPAY'
    const isPresaleTailStage = isPresaleUnpaid && presale.payNode === 'tail'

    // 取消资格以服务端为准（预售门禁同源）：接口有 can_apply_cancel 时直接用它，
    // 缺失（历史接口/旧缓存）时才回退到本地状态规则
    const canApplyCancelRaw = apiOrder.can_apply_cancel ?? apiOrder.canApplyCancel
    const apiCanCancel =
      canApplyCancelRaw === undefined || canApplyCancelRaw === null || canApplyCancelRaw === ''
        ? null
        : Number(canApplyCancelRaw) === 1

    // 对齐小程序 comp-tradeitem：待付款的定金预售展示当前节点金额（应付定金 / 应付尾款）
    const presaleCurrentNode = isPresaleUnpaid
      ? findPresaleNode(presale, presale.payNode)
      : null
    const isPresalePayableAmount =
      presale.presaleMode === 'deposit' &&
      presaleCurrentNode != null &&
      presaleCurrentNode.amountCents > 0
    const payableNode = isPresalePayableAmount ? presale.payNode : ''

    const distributorId = String(
      apiOrder.distributor_id ??
        apiOrder.shop_id ??
        apiOrder.team_id ??
        apiOrder.distributorId ??
        '0'
    )

    return {
      orderId,
      orderTime,
      distributorId,
      storeName: apiOrder.distributor_name || apiOrder.store_name || apiOrder.shop_name || '',
      payStatus,
      isPaid,
      status,
      deliveryStatusRaw,
      isPartialDelivery,
      statusText: OrderTransformer.getOrderStatusText(status),
      orderStatusMsg,
      orderStatusDes,
      payType,
      offlinePayCheckStatus,
      isOfflinePendingReview,
      items,
      totalAmount,
      shippingAddress: apiOrder.shipping_address,
      // 根据订单状态判断可执行的操作（部分发货对齐 vshop PAYED+PARTAIL）
      canCancel:
        !isPartialDelivery &&
        (apiCanCancel ??
          ((status === 'pending_payment' && !isOfflinePendingReview && !isPresaleTailStage) ||
            ['pending_shipment', 'shipped'].includes(status))),
      canPay: status === 'pending_payment' && !isOfflinePendingReview,
      canChangeOfflineVoucher: isOfflineRejected,
      canConfirmReceipt: status === 'shipped' && !isPartialDelivery,
      canInvoice: ['pending_shipment', 'shipped'].includes(status),
      canViewLogistics:
        isPartialDelivery || ['shipped', 'completed'].includes(status),
      canApplyAftersales:
        hasAftersalesQuota &&
        (isPartialDelivery || ['shipped', 'completed'].includes(status)),
      canReview: status === 'pending_review',
      presale,
      presalePayIsTail: isPresaleTailStage,
      /** 待付款自动取消剩余秒数（订单详情倒计时） */
      autoCancelSeconds: Number(apiOrder.auto_cancel_seconds || 0),
      displayStatusBadge: orderStatusMsg,
      /** 列表/详情本次应付金额（元）：定金预售待付款为当前节点金额，否则为订单总额 */
      payableAmount: isPresalePayableAmount ? presaleCurrentNode.amountCents / 100 : totalAmount,
      isPresalePayableAmount,
      payableNode,
      displayPayableCents: isPresalePayableAmount
        ? presaleCurrentNode.amountCents
        : Number(apiOrder.total_fee || apiOrder.total_amount || 0),
    }
  }

  /**
   * 格式化金额（分 → 元字符串）
   */
  private static formatFen(fen: number): string {
    return (Number(fen || 0) / 100).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  private static formatTimestamp(value: string | number): string {
    if (!value) return ''
    const num = Number(value)
    if (isNaN(num)) return String(value)
    const ms = num < 1e12 ? num * 1000 : num
    const date = new Date(ms)
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    const h = String(date.getHours()).padStart(2, '0')
    const min = String(date.getMinutes()).padStart(2, '0')
    const s = String(date.getSeconds()).padStart(2, '0')
    return `${y}-${m}-${d} ${h}:${min}:${s}`
  }

  /**
   * 转换物流轨迹
   */
  static toLogisticsTraces(raw: any): Array<{ time: string; content: string }> {
    return (raw.logistics_traces ?? []).map((t: any) => ({
      time: String(t.time || ''),
      content: String(t.content || ''),
    }))
  }

  /**
   * 转换物流查询接口返回的轨迹列表
   */
  static toTrackerPullTraces(raw: any): Array<{ time: string; content: string }> {
    const traces = raw?.data ?? raw ?? []
    return (Array.isArray(traces) ? traces : []).map((trace: IApiTrackerPullTrace) => ({
      time: String(trace?.AcceptTime || ''),
      content: String(trace?.AcceptStation || ''),
    }))
  }

  /**
   * 转换订单详情
   */
  static toOrderDetailModel(raw: any) {
    const base = OrderTransformer.toOrderModel(raw)

    const shippingMethodMap: Record<string, string> = {
      express: '3803dc9a.790974',
      logistics: '3803dc9a.790974',
      ziti: '3803dc9a.7f549e',
      merchant: '3803dc9a.0bb9f8',
    }

    const invoiceTypeMap: Record<string, string> = {
      normal: '3803dc9a.8e839e',
      electronic: '3803dc9a.ac84ee',
      no: '3803dc9a.84754e',
    }

    return {
      ...base,
      receiverName: raw.receiver_name ?? '',
      receiverMobile: raw.receiver_mobile ?? '',
      shippingAddress:
        raw.shipping_address ??
        [raw.receiver_state, raw.receiver_city, raw.receiver_district, raw.receiver_address]
          .filter(Boolean)
          .join(' '),
      itemFee: OrderTransformer.formatFen(raw.item_fee_new ?? raw.item_fee ?? 0),
      marketFee: OrderTransformer.formatFen(raw.market_fee ?? 0),
      freightFee: OrderTransformer.formatFen(raw.freight_fee ?? 0),
      discountFee: OrderTransformer.formatFen(raw.discount_fee ?? 0),
      promotionDiscount: OrderTransformer.formatFen(raw.promotion_discount ?? 0),
      couponDiscount: OrderTransformer.formatFen(raw.coupon_discount ?? 0),
      memberDiscount: OrderTransformer.formatFen(raw.member_discount ?? 0),
      pointFee: OrderTransformer.formatFen(raw.point_fee ?? 0),
      totalFee: OrderTransformer.formatFen(Number(raw.total_fee || raw.total_amount || 0)),
      logisticsNo: raw.logistics_no ?? raw.delivery_code ?? '',
      logisticsCompany: raw.logistics_company ?? raw.delivery_corp ?? '',
      logisticsTraces: OrderTransformer.toLogisticsTraces(raw),
      payTime: raw.pay_time ? String(raw.pay_time) : '',
      shippingMethod: shippingMethodMap[raw.receipt_type ?? ''] || raw.receipt_type || '',
      invoiceInfo: invoiceTypeMap[raw.invoice_type ?? ''] || raw.invoice_info || '',
      storeName: raw.distributor_name || raw.store_name || raw.shop_name || '',
    }
  }

  /**
   * 批量转换订单列表
   */
  static toOrderListModel(response: any) {
    const data = response?.data || response
    const pager = data?.pager || response?.pager || {}
    const orders = data?.list || data?.orders || []
    return {
      orders: orders.map(OrderTransformer.toOrderModel),
      total: Number((pager?.count ?? data?.total_count ?? data?.total) || 0),
      page: Number((pager?.page_no ?? data?.page ?? data?.current_page) || 1),
      pageSize: Number((pager?.page_size ?? data?.pageSize ?? data?.page_size) || 10),
    }
  }
}
