import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const cwd = process.cwd()
const pageSource = readFileSync(path.resolve(cwd, 'app/pages/merchant/index.vue'), 'utf8')
const clientSource = readFileSync(
  path.resolve(cwd, 'app/infrastructure/http/clients/MerchantSettlementApiClient.ts'),
  'utf8'
)
const composableSource = readFileSync(
  path.resolve(cwd, 'app/composables/useMerchantSettlement.ts'),
  'utf8'
)

test('merchant page uses three-step wizard with preview on step 3', () => {
  assert.match(pageSource, /uiStep === 3/)
  assert.match(pageSource, /merchantSettlement\.step3/)
  assert.match(pageSource, /previewRows/)
})

test('merchant form keeps legal and contact sections separate', () => {
  assert.match(pageSource, /legalSection/)
  assert.match(pageSource, /contactSection/)
  assert.match(pageSource, /form\.legal_name/)
  assert.match(pageSource, /form\.contact_name/)
})

test('merchant client calls settlement apply paths under wxapp', () => {
  assert.match(clientSource, /\/wxapp\/merchant\/basesetting/)
  assert.match(clientSource, /\/wxapp\/merchant\/settlementapply\/\$\{step\}/)
  assert.match(clientSource, /contact_name/)
  assert.match(clientSource, /contact_mobile/)
})

test('composable submits steps 1 through 3 sequentially', () => {
  assert.match(composableSource, /saveSettlementStep\(\s*1/)
  assert.match(composableSource, /saveSettlementStep\(\s*2/)
  assert.match(composableSource, /saveSettlementStep\(\s*3/)
})
