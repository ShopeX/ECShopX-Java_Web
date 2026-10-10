import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const balancePageSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/balance.vue'),
  'utf8'
)
const rechargePageSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/recharge.vue'),
  'utf8'
)
const accountHomeSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/index.vue'),
  'utf8'
)
const pointsPageSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/points.vue'),
  'utf8'
)
const consumptionPageSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/deposit/consumption.vue'),
  'utf8'
)
const rechargeRecordsPageSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/deposit/recharge-records.vue'),
  'utf8'
)
const paymentPageSource = readFileSync(
  resolve(process.cwd(), 'app/pages/payment/index.vue'),
  'utf8'
)
const clientSource = readFileSync(
  resolve(process.cwd(), 'app/infrastructure/http/clients/DepositApiClient.ts'),
  'utf8'
)

describe('member deposit feature (ECX-9887)', () => {
  it('aligns balance page with PC Figma combined recharge surface', () => {
    expect(balancePageSource).toContain('data-testid="account-balance-page"')
    expect(balancePageSource).toContain('px-[128px] py-[32px]')
    expect(balancePageSource).not.toContain('max-w-[1440px]')
    expect(balancePageSource).toContain('data-testid="balance-summary-card"')
    expect(balancePageSource).toContain('linear-gradient(to right, #4ba1ff, #1b82f3)')
    expect(balancePageSource).toContain('text-[#3296fa]')
    expect(balancePageSource).toContain('data-testid="recharge-records"')
    expect(balancePageSource).toContain('data-testid="consumption-records"')
    expect(balancePageSource).toContain('data-testid="recharge-option"')
    expect(balancePageSource).toContain('data-testid="payment-method"')
    expect(balancePageSource).toContain('data-testid="recharge-agreement"')
    expect(balancePageSource).toContain('data-testid="recharge-submit"')
    expect(balancePageSource).toContain('data-testid="deposit-note"')
    expect(balancePageSource).toContain('resolveDepositDescription')
    expect(balancePageSource).toContain('resolveDepositAgreement')
    expect(balancePageSource).toContain('depositDescription')
    expect(balancePageSource).toContain('data-testid="deposit-note-content"')
    expect(balancePageSource).toMatch(
      /v-if="depositDescription"[\s\S]*v-html="depositDescription"/
    )
    expect(balancePageSource).not.toContain('v-if="agreement"\n                class="whitespace-pre-wrap')
    expect(balancePageSource).toContain('暂未配置充值协议')
    expect(clientSource).toContain('description_content')
    expect(clientSource).toContain('protocol_content')
    expect(balancePageSource).toContain("from: 'recharge'")
    expect(balancePageSource).toContain('totalFee')
    expect(balancePageSource).toContain('recharge_rule_id')
    expect(balancePageSource).toContain('我的余额')
    expect(balancePageSource).toContain('会员储值暂未开放')
  })

  it('keeps /account/recharge as a redirect to the balance page', () => {
    expect(rechargePageSource).toContain("localePath('/account/balance')")
    expect(rechargePageSource).toContain('navigateTo')
  })

  it('hides balance entry when deposit is closed on account home', () => {
    expect(accountHomeSource).toContain('data-testid="account-home-page"')
    expect(accountHomeSource).toContain('data-testid="account-stat-balance"')
    expect(accountHomeSource).toContain('v-if="depositEnabled"')
    expect(accountHomeSource).toContain("localePath('/account/balance')")
    expect(accountHomeSource).toContain('loadDepositAvailability')
  })

  it('links points entry to the points list page', () => {
    expect(accountHomeSource).toContain('data-testid="account-stat-point"')
    expect(accountHomeSource).toContain("localePath('/account/points')")
    expect(pointsPageSource).toContain('data-testid="account-points-page"')
    expect(pointsPageSource).toContain('useMemberPoint')
    expect(pointsPageSource).toContain('data-testid="points-list"')
  })

  it('adds consumption and recharge record pages', () => {
    expect(consumptionPageSource).toContain('account-deposit-consumption-page')
    expect(consumptionPageSource).toContain('getConsumeOrders')
    expect(consumptionPageSource).toContain('/account/orders/')
    expect(rechargeRecordsPageSource).toContain('account-deposit-recharge-records-page')
    expect(rechargeRecordsPageSource).toContain('income')
    expect(rechargeRecordsPageSource).toContain(':enable-refund="true"')
    expect(rechargeRecordsPageSource).toContain('/account/balance')
  })

  it('routes recharge payment results back to balance / recharge records', () => {
    expect(paymentPageSource).toContain('isRechargePayment')
    expect(paymentPageSource).toContain('/account/balance')
    expect(paymentPageSource).toContain('/account/deposit/recharge-records')
    expect(paymentPageSource).toContain('data-testid="payment-success-primary"')
    expect(paymentPageSource).toContain('充值成功')
    expect(paymentPageSource).toContain('到账处理中')
    expect(paymentPageSource).toContain('支付结果确认中')
    expect(paymentPageSource).toContain('data-testid="payment-success-secondary"')
    expect(paymentPageSource).toContain('data-testid="payment-crediting-records"')
  })

  it('supports deposit list and recharge rule id APIs without admin settings', () => {
    expect(clientSource).toContain('getRechargeRuleList')
    expect(clientSource).toContain('getRechargeAgreement')
    expect(clientSource).toContain('rechargeNew')
    expect(clientSource).toContain('getDepositList')
    expect(clientSource).toContain('getConsumeOrders')
    expect(clientSource).toContain('createRefundApply')
    expect(clientSource).toContain('cancelRefundApply')
    expect(clientSource).toContain('getPayEligibility')
    expect(clientSource).toContain('recharge_rule_id')
    expect(clientSource).not.toContain('getDepositSettings')
  })

  it('loads recharge payment methods with deposit_recharge order_type', () => {
    expect(balancePageSource).toContain("order_type: 'deposit_recharge'")
    expect(balancePageSource).toContain('recharge_rule_id')
  })
})
