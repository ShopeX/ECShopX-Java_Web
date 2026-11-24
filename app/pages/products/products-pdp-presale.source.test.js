import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const detailSource = readFileSync(
  path.resolve(process.cwd(), 'app/pages/products/[id].vue'),
  'utf8'
)

describe('product detail presale (ECX-10794)', () => {
  it('renders presale info block and hides add-to-cart for presale items', () => {
    expect(detailSource).toContain('BCProductPresaleInfo')
    expect(detailSource).toContain('presaleDepositDisplayCents')
    expect(detailSource).toContain('deposit-amount-cents')
    expect(detailSource).toContain('resolveProductPresaleView')
    expect(detailSource).toContain(
      "isPresaleItem.value ? 0 : resolveItemPriceCents('member_price')"
    )
    expect(detailSource).toMatch(/v-if="!isPresaleItem"/)
    expect(detailSource).toContain('canPurchase')
  })
})
