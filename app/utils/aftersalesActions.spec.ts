import { describe, expect, it } from 'vitest'
import {
  canSubmitAftersalesSendback,
  getAftersalesActionButtons,
  localizeAftersalesActionButtons,
} from './aftersalesActions'

describe('getAftersalesActionButtons', () => {
  it('shows cancel only at progress 0 (vshop refund-detail)', () => {
    const actions = getAftersalesActionButtons({
      aftersales_bn: '1',
      progress: 0,
    })
    expect(actions.map((a) => a.type)).toEqual(['cancel'])
  })

  it('shows fill logistics and cancel at progress 1', () => {
    const actions = getAftersalesActionButtons({
      aftersales_bn: '2',
      progress: 1,
    })
    expect(actions.map((a) => a.type)).toEqual(['sendback', 'cancel'])
  })

  it('does not show apply-again at progress 3 (vshop UI is commented out)', () => {
    const actions = getAftersalesActionButtons({
      aftersales_bn: '4',
      progress: 3,
      aftersales_status: 3,
    })
    expect(actions).toEqual([])
  })

  it('ignores app_info.buttons (vshop after-sale-detail does not use them)', () => {
    const actions = getAftersalesActionButtons({
      aftersales_bn: '5',
      progress: 2,
      app_info: {
        buttons: [{ name: '联系客户', type: 'contact' }],
      },
    })
    expect(actions).toEqual([])
  })
})

describe('localizeAftersalesActionButtons', () => {
  it('maps known action types to i18n keys', () => {
    const translate = (key: string) => `tr:${key}`
    const localized = localizeAftersalesActionButtons(
      [
        { type: 'sendback', name: '' },
        { type: 'cancel', name: '' },
      ],
      translate
    )
    expect(localized.map((b) => b.name)).toEqual(['tr:932460cc.f33f84', 'tr:932460cc.eaffc1'])
  })
})

describe('canSubmitAftersalesSendback', () => {
  it('requires courier and tracking number', () => {
    expect(canSubmitAftersalesSendback({ corpCode: '', logiNo: '1' }).ok).toBe(false)
    expect(canSubmitAftersalesSendback({ corpCode: 'SF', logiNo: '' }).ok).toBe(false)
    expect(canSubmitAftersalesSendback({ corpCode: 'SF', logiNo: '123' }).ok).toBe(true)
  })
})