import { describe, expect, it } from 'vitest'
import {
  formatFenToYuan,
  parseDepositEnabledFlag,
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

  it('maps deposit list status labels', () => {
    expect(resolveDepositStatusLabel('processing')).toBe('处理中')
    expect(resolveDepositStatusLabel('pending')).toBe('待支付')
    expect(resolveDepositStatusLabel('failed')).toBe('失败')
    expect(resolveDepositStatusLabel('success')).toBe('')
    expect(resolveDepositStatusLabel('')).toBe('')
  })
})
