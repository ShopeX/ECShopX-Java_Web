import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const balancePageSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/balance.vue'),
  'utf8'
)
const accountHomeSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/index.vue'),
  'utf8'
)
const clientSource = readFileSync(
  resolve(process.cwd(), 'app/infrastructure/http/clients/DepositApiClient.ts'),
  'utf8'
)

describe('member balance page', () => {
  it('exposes the recharge surface from the balance subpage', () => {
    expect(balancePageSource).toContain('data-testid="account-balance-page"')
    expect(balancePageSource).toContain('px-[128px] py-[32px]')
    expect(balancePageSource).not.toContain('max-w-[1440px]')
    expect(balancePageSource).toContain('data-testid="recharge-option"')
    expect(balancePageSource).toContain('data-testid="payment-method"')
    expect(balancePageSource).toContain('data-testid="recharge-agreement"')
    expect(balancePageSource).toContain('depositApiClient')
    expect(balancePageSource).toContain('个人中心 / 我的余额')
    expect(balancePageSource).toContain('data-testid="balance-breadcrumb-account"')
    expect(balancePageSource).toContain("localePath('/account')")
  })

  it('exposes the personal center summary from the account home page', () => {
    expect(accountHomeSource).toContain('data-testid="account-home-page"')
    expect(accountHomeSource).toContain('个人中心')
    expect(accountHomeSource).toContain('data-testid="account-profile-summary"')
    expect(accountHomeSource).toContain(
      'class="h-14 w-14 shrink-0 rounded-full border border-[#e5e5e5] object-cover"'
    )
    expect(accountHomeSource).toContain(
      'class="flex min-w-0 flex-col items-start justify-center gap-2"'
    )
    expect(accountHomeSource).toContain('bg-[#f3f4f7] px-1 py-0.5')
    expect(accountHomeSource).toContain('text-[14px] font-normal leading-5 text-[#4a5565]')
    expect(accountHomeSource).toContain(
      'text-[14px] font-normal leading-5 text-[#4a5565] underline'
    )
    expect(accountHomeSource).toContain('text-[24px] font-medium leading-9 text-[#191a1d]')
    expect(accountHomeSource).toContain('data-testid="account-stat-coupon"')
    expect(accountHomeSource).toContain('data-testid="account-stat-point"')
    expect(accountHomeSource).toContain('data-testid="account-stat-balance"')
    expect(accountHomeSource).toContain("localePath('/account/balance')")
  })

  it('supports the member recharge API flow', () => {
    expect(clientSource).toContain('getRechargeRuleList')
    expect(clientSource).toContain('getRechargeAgreement')
    expect(clientSource).toContain('rechargeNew')
  })
})
