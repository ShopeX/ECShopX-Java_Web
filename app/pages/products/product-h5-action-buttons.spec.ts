import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const source = readFileSync(path.resolve(process.cwd(), 'app/pages/products/[id].vue'), 'utf8')

describe('product H5 action buttons', () => {
  it('centers purchase button content on mobile and desktop', () => {
    const purchaseButtons = [
      ...source.matchAll(/class="([^"]*)"[^:]*:class="primaryPurchaseButtonClass"/g),
    ].map((match) => match[1] ?? '')

    expect(purchaseButtons).toHaveLength(2)
    const mobilePurchase = purchaseButtons.find((cls) => cls.includes('flex-1'))
    const desktopPurchase = purchaseButtons.find((cls) => cls.includes('w-full'))

    expect(mobilePurchase).toBeTruthy()
    expect(mobilePurchase).toContain('items-center')
    expect(mobilePurchase).toContain('justify-center')
    expect(mobilePurchase).toContain('text-center')

    expect(desktopPurchase).toBeTruthy()
    expect(desktopPurchase).toContain('items-center')
    expect(desktopPurchase).toContain('justify-center')
    expect(desktopPurchase).toContain('text-center')
  })
})
