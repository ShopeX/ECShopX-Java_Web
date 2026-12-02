import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const source = readFileSync(
  path.resolve(process.cwd(), 'app/components/BCProductPresaleInfo/BCProductPresaleInfo.vue'),
  'utf8'
)

describe('BCProductPresaleInfo deposit note', () => {
  it('shows labeled deposit note in deposit meta rows when non-refundable', () => {
    expect(source).toContain("view.showDepositNonRefundableNote")
    expect(source).toContain("ecx10653.depositNoteLabel")
    expect(source).toContain('depositNoteText')
    expect(source).toContain("data-testid=\"product-presale-deposit-note\"")
    expect(source).toMatch(
      /balanceRange \|\| deliveryDisplay \|\| view\.showDepositNonRefundableNote/
    )
  })

  it('prefers custom rule_content for deposit note and avoids duplicate rule block', () => {
    expect(source).toContain("props.view.ruleContent.trim()")
    expect(source).toContain("ecx10653.depositNonRefundableNote")
    expect(source).toMatch(
      /v-if="view\.ruleContent && !view\.showDepositNonRefundableNote"/
    )
  })
})
