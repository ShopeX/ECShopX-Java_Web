import { computed, ref } from 'vue'
import { orderApiClient } from '~/infrastructure/http/clients/OrderApiClient'
import type { IOrderPresaleView } from '~/types/api/presale'
import {
  buildCancelOrderPayload,
  isPaidOrder,
  type CancelOrderReasonValue,
} from '~/utils/orderCancel'
import { resolveCancelTipKey } from '~/utils/orderCancelTip'

export interface OrderCancelTarget {
  orderId: string
  isPaid?: boolean
  payStatus?: string | null
  /** 订单领域状态：pending_payment / pending_shipment / shipped / completed */
  status?: string
  /** presaleDetail 解析结果 */
  presale?: IOrderPresaleView | null
}

export interface OrderCancelReasonInput {
  reason?: CancelOrderReasonValue
  otherReason?: string
}

export function useOrderCancel() {
  const toast = useToastMessage()
  const { confirm } = useModal()
  const { t } = useI18n()

  const reasonModalVisible = ref(false)
  const cancelSubmitting = ref(false)
  const pendingOrder = ref<{ orderId: string; isPaid: boolean } | null>(null)
  /** 预售取消提示的 i18n key（普通订单/不可取消阶段为空） */
  const cancelTipKey = ref<string | null>(null)
  let afterSuccess: (() => Promise<void> | void) | null = null

  const cancelTip = computed(() => (cancelTipKey.value ? t(cancelTipKey.value) : ''))

  function takeCancelTip(order: OrderCancelTarget): string | null {
    return resolveCancelTipKey({
      isPresale: Boolean(order.presale?.isPresaleOrder),
      presaleMode: String(order.presale?.presaleMode ?? ''),
      payNode: String(order.presale?.payNode ?? ''),
      depositRefundable: Boolean(order.presale?.depositRefundable),
      orderStatus: String(order.status ?? ''),
    })
  }

  function requestCancel(
    order: OrderCancelTarget,
    onSuccess?: () => Promise<void> | void
  ): Promise<boolean> | void {
    const isPaid = isPaidOrder(order)
    pendingOrder.value = { orderId: order.orderId, isPaid }
    cancelTipKey.value = takeCancelTip(order)
    afterSuccess = onSuccess || null

    if (isPaid) {
      reasonModalVisible.value = true
      return
    }

    return new Promise<boolean>((resolve) => {
      const baseContent = t('f62e8236.2baf23')
      confirm({
        title: t('de8076e6.b21b5e'),
        content: cancelTip.value ? `${baseContent} ${cancelTip.value}` : baseContent,
        onConfirm: async () => {
          const success = await submitCancel()
          resolve(success)
        },
        onCancel: () => resolve(false),
      })
    })
  }

  async function submitCancel(input?: OrderCancelReasonInput) {
    if (!pendingOrder.value) return false

    cancelSubmitting.value = true
    try {
      const payload = buildCancelOrderPayload({
        orderId: pendingOrder.value.orderId,
        isPaid: pendingOrder.value.isPaid,
        reason: input?.reason,
        otherReason: input?.otherReason,
      })

      await orderApiClient.cancelOrder(payload)
      toast.show(t('f62e8236.5af500'))
      reasonModalVisible.value = false
      await afterSuccess?.()
      return true
    } catch (err: any) {
      if (err?.message !== 'other_reason_required') {
        toast.show(err?.message || t('f62e8236.c623f1'))
      }
      return false
    } finally {
      cancelSubmitting.value = false
    }
  }

  function closeReasonModal() {
    if (cancelSubmitting.value) return
    reasonModalVisible.value = false
  }

  return {
    reasonModalVisible,
    cancelSubmitting,
    cancelTip,
    requestCancel,
    submitCancel,
    closeReasonModal,
  }
}
