import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import test from 'node:test'

const source = readFileSync(new URL('./couponDisplayTransformer.ts', import.meta.url), 'utf8')
const script = stripTypeScriptTypes(source)
  .replace(/^import .*$/gm, '')
  .replace('export class CouponDisplayTransformer', 'class CouponDisplayTransformer')
const Transformer = new Function(`${script}; return CouponDisplayTransformer`)()

test('coupon details preserve admin description separately from the scope summary', () => {
  const coupon = Transformer.toCouponModel({
    card_id: 42,
    apply_scope: 'Selected products',
    description: 'Admin rule\nSecond line <script>alert(1)</script>',
  })
  assert.equal(coupon.ruleText, 'Selected products')
  assert.equal(coupon.ruleDescription, 'Admin rule\nSecond line <script>alert(1)</script>')
})

test('missing admin description does not invent rules from the display summary', () => {
  assert.equal(Transformer.toCouponModel({ apply_scope: 'All products' }).ruleDescription, '')
  assert.equal(Transformer.toCouponModel({ description: null }).ruleDescription, '')
})
