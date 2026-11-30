import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const source = readFileSync(
  path.resolve(process.cwd(), 'app/pages/checkout/index.vue'),
  'utf8'
)

function depositBlocks(template: string) {
  const marker = 'data-testid="checkout-item-deposit"'
  const blocks: string[] = []
  let from = 0
  while (from < template.length) {
    const index = template.indexOf(marker, from)
    if (index < 0) break
    blocks.push(template.slice(Math.max(0, index - 180), index + 280))
    from = index + marker.length
  }
  return blocks
}

describe('checkout deposit amount', () => {
  it('is bold and keeps the current gray color on desktop and mobile', () => {
    const blocks = depositBlocks(source)

    expect(blocks).toHaveLength(2)
    for (const block of blocks) {
      expect(block).toContain('class="text-xs leading-4 text-[#4a5565]"')
      expect(block).toContain("$t('ecx10653.depositRow')")
      expect(block).toContain(
        '<span class="font-bold" data-testid="checkout-item-deposit-amount">'
      )
      expect(block).not.toContain('class="text-xs leading-4 text-[#4a5565] font-bold"')
    }
  })
})
