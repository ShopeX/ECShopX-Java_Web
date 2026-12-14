/**
 * 售后详情操作按钮：对齐 ecshopx-vshop（`after-sale-detail.js` / `refund-detail.js`）。
 * - 仅按 `progress` 展示，不使用 `app_info.buttons`（小程序未读该字段）
 * - progress === 0：撤销申请
 * - progress === 1：填写物流信息 + 撤销申请
 * - 「联系客服」由详情页固定按钮（SpChat / 美洽）承担，不在此列表
 * - progress 3/5「再次申请」等在 vshop 为注释代码，此处不展示
 */

export interface AftersalesActionButton {
  type: string
  name: string
  primary?: boolean
  action?: string
}

const ACTION_LABEL_KEYS: Record<string, string> = {
  cancel: '932460cc.eaffc1',
  sendback: '932460cc.f33f84',
}

export function localizeAftersalesActionButtons(
  buttons: AftersalesActionButton[],
  translate: (key: string) => string
): AftersalesActionButton[] {
  return buttons.map((button) => {
    const key = ACTION_LABEL_KEYS[button.type]
    return key ? { ...button, name: translate(key) } : button
  })
}

/** 从 `GET /wxapp/aftersales/info` 单条记录推导操作按钮 */
export function getAftersalesActionButtons(record: Record<string, unknown>): AftersalesActionButton[] {
  const bn = String(record.aftersales_bn ?? record.aftersales_id ?? '').trim()
  if (!bn) return []

  const progress = Number(record.progress ?? 0)

  if (progress === 1) {
    return [
      { type: 'sendback', name: '', primary: true, action: 'sendback' },
      { type: 'cancel', name: '', action: 'close' },
    ]
  }

  if (progress === 0) {
    return [{ type: 'cancel', name: '', action: 'close' }]
  }

  return []
}

export function canSubmitAftersalesSendback(values: {
  corpCode?: string
  logiNo?: string
}): { ok: boolean; message?: string } {
  const corpCode = (values.corpCode ?? '').trim()
  const logiNo = (values.logiNo ?? '').trim()
  if (corpCode === '') return { ok: false, message: '请选择物流公司' }
  if (logiNo === '') return { ok: false, message: '请填写运单号' }
  return { ok: true }
}