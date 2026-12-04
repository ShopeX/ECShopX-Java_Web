import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const source = readFileSync(path.resolve(process.cwd(), 'app/pages/checkout/index.vue'), 'utf8')

describe('checkout points deduction UI', () => {
  it('uses the Figma set-points button and editor instead of checkboxes', () => {
    expect(source).toContain('data-testid="checkout-points-set-button"')
    expect(source).toContain('data-testid="checkout-points-editor"')
    expect(source).toContain('data-testid="checkout-points-applied"')
    expect(source).toContain("$t('ecx10974.setUsePoints')")
    expect(source).toContain("$t('ecx10974.useAllPoints')")
    expect(source).toContain("$t('ecx10974.cancelUsePoints')")
    expect(source).not.toContain(":label=\"$t('ee3264ed.f929c7')\"")
    expect(source).not.toContain(":label=\"$t('ee3264ed.a23745')\"")
    expect(source).toContain('border border-[#111]')
    expect(source).toContain('bg-[#1a1d20]')
  })
})
