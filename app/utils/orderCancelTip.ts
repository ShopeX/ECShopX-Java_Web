/**
 * 取消订单前的预售提示（ECX-11636）
 *
 * 只决定「显不显示提示、显示哪条 key」，金额与能否退款仍由服务端裁定。
 * 文案见 `ecx10653.cancelTip*`。
 */

export interface ICancelTipInput {
  /** presaleDetail.is_presale */
  isPresale: boolean
  /** presaleDetail.presale_type：deposit / full */
  presaleMode: string
  /** presaleDetail.progress.current：deposit / tail / full / delivery_or_ziti */
  payNode: string
  /** presaleDetail.deposit_refundable */
  depositRefundable: boolean
  /** 订单领域模型 status：pending_payment / pending_shipment / shipped / completed / cancelled */
  orderStatus: string
}

/** 可取消的阶段，其余阶段不展示提示 */
const CANCELABLE_STATUSES = ['pending_payment', 'pending_shipment']

/**
 * 取消确认弹窗里的预售提示 key；普通订单、全款预售或不可取消阶段返回 null。
 *
 * - 定金期、尾款期（可退定金）：取消后退还已付定金
 * - 待发货 + 定金可退：退还全部已付金额
 * - 待发货 + 定金不可退：只退还尾款
 */
export function resolveCancelTipKey(input: ICancelTipInput): string | null {
  if (!input?.isPresale) return null
  // 全款预售没有定金，沿用普通全款退款，不额外提示
  if (input.presaleMode === 'full') return null
  if (!CANCELABLE_STATUSES.includes(String(input.orderStatus ?? ''))) return null

  const payNode = String(input.payNode ?? '')

  if (payNode === 'deposit') return 'ecx10653.cancelTipDepositRefundable'

  if (payNode === 'tail') {
    return input.depositRefundable ? 'ecx10653.cancelTipDepositRefundable' : null
  }

  if (payNode === 'delivery_or_ziti') {
    return input.depositRefundable ? 'ecx10653.cancelTipFullRefund' : 'ecx10653.cancelTipTailOnly'
  }

  // closed 等：不额外提示
  return null
}
