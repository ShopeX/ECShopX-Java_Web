import { describe, expect, it } from 'vitest'
import {
  formatFenToYuan,
  fenToYuanLabel,
  parseDepositEnabledFlag,
  resolveDepositAgreement,
  resolveDepositApplyStatusLabel,
  resolveDepositDescription,
  resolveDepositEnabled,
  resolveDepositStatusLabel,
  resolveMonthlySpentFen,
} from '../utils/memberDeposit'

describe('memberDeposit helpers', () => {
  it('parses deposit enabled flags', () => {
    expect(parseDepositEnabledFlag(false)).toBe(false)
    expect(parseDepositEnabledFlag('false')).toBe(false)
    expect(parseDepositEnabledFlag(true)).toBe(true)
    expect(parseDepositEnabledFlag(undefined)).toBeNull()
    expect(resolveDepositEnabled({ enabled: '0' })).toBe(false)
    expect(resolveDepositEnabled({ deposit_enabled: 1 })).toBe(true)
  })

  it('formats fen and monthly spent', () => {
    expect(formatFenToYuan(26000)).toBe('260.00')
    expect(formatFenToYuan(null, '--')).toBe('--')
    expect(resolveMonthlySpentFen({ month_consume: 15800 })).toBe(15800)
    expect(resolveMonthlySpentFen({})).toBeNull()
  })

  it('resolves agreement and description from recharge/agreement payload fields', () => {
    const payload = {
      content: '<p>甲方协议</p>',
      protocol_content: '<p>储值协议</p>',
      description_content: '<p>储值说明</p>',
    }
    expect(resolveDepositAgreement(payload)).toBe('<p>储值协议</p>')
    expect(resolveDepositDescription(payload)).toBe('<p>储值说明</p>')
    expect(resolveDepositAgreement({ content: '<p>兼容 content</p>' })).toBe('<p>兼容 content</p>')
    expect(resolveDepositDescription({ content: '这是协议' })).toBe('')
    expect(resolveDepositDescription({})).toBe('')
  })

  it('maps deposit list status labels', () => {
    expect(resolveDepositStatusLabel('processing')).toBe('处理中')
    expect(resolveDepositStatusLabel('pending')).toBe('待支付')
    expect(resolveDepositStatusLabel('failed')).toBe('失败')
    expect(resolveDepositStatusLabel('success')).toBe('')
    expect(resolveDepositStatusLabel('')).toBe('')
  })

  it('maps deposit refund apply status labels', () => {
    expect(resolveDepositApplyStatusLabel('pending')).toBe('退款审核中')
    expect(resolveDepositApplyStatusLabel('refunding')).toBe('退款处理中')
    expect(resolveDepositApplyStatusLabel('failed')).toBe('退款处理中')
    expect(resolveDepositApplyStatusLabel('refunded')).toBe('已退')
    expect(resolveDepositApplyStatusLabel('rejected')).toBe('退款已驳回')
    expect(resolveDepositApplyStatusLabel('none')).toBe('')
    expect(fenToYuanLabel(1234)).toBe('¥12.34')
  })
})
