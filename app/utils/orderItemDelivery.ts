/**
 * 订单商品行发货状态（对齐 ecshopx-admin OrderListTable.getItemShipLabel）
 */

export type OrderItemShipLabelKind = 'partial' | 'shipped'

export function normalizeDeliveryStatus(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toUpperCase()
}

export function isPartialDeliveryStatus(value: unknown): boolean {
  const normalized = normalizeDeliveryStatus(value)
  return normalized === 'PARTAIL' || normalized === 'PARTIAL' || normalized === 'PARTAIL_DELIVERY'
}

export interface OrderItemShipSource {
  deliveryStatus?: unknown
  deliveryItemNum?: unknown
  quantity?: unknown
  shipStatus?: unknown
}

export function resolveOrderItemShipLabelKind(
  item: OrderItemShipSource
): OrderItemShipLabelKind | null {
  const deliveryStatus = normalizeDeliveryStatus(item.deliveryStatus)
  const quantity = Number(item.quantity ?? 0)
  const deliveryItemNum = Number(item.deliveryItemNum ?? 0)
  const shipStatus = Number(item.shipStatus ?? 0)

  if (
    deliveryStatus === 'PENDING' &&
    deliveryItemNum > 0 &&
    quantity > 0 &&
    deliveryItemNum < quantity
  ) {
    return 'partial'
  }

  if (deliveryStatus === 'DONE' || shipStatus === 1) {
    return 'shipped'
  }

  return null
}

export const ORDER_ITEM_SHIP_LABEL_I18N: Record<OrderItemShipLabelKind, string> = {
  partial: 'de8076e6.5296ac',
  shipped: 'de8076e6.355409',
}
