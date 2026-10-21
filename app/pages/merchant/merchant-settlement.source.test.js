import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const cwd = process.cwd()
const pageSource = readFileSync(path.resolve(cwd, 'app/pages/merchant/index.vue'), 'utf8')
const stepNavSource = readFileSync(
  path.resolve(cwd, 'app/pages/merchant/components/MerchantStepNav.vue'),
  'utf8'
)
const clientSource = readFileSync(
  path.resolve(cwd, 'app/infrastructure/http/clients/MerchantSettlementApiClient.ts'),
  'utf8'
)
const composableSource = readFileSync(
  path.resolve(cwd, 'app/composables/useMerchantSettlement.ts'),
  'utf8'
)
const authMiddlewareSource = readFileSync(
  path.resolve(cwd, 'app/middleware/auth.global.ts'),
  'utf8'
)

test('merchant page uses three-step wizard with preview on step 3', () => {
  assert.match(pageSource, /uiStep === 3/)
  assert.match(pageSource, /merchantSettlement\.step3/)
  assert.match(pageSource, /MerchantPreviewField/)
  assert.match(stepNavSource, /mobileSteps/)
})

test('merchant page skips settlement account login and shows wizard directly', () => {
  assert.doesNotMatch(pageSource, /merchantSettlement\.loginTitle/)
  assert.doesNotMatch(pageSource, /isMerchantLoggedIn/)
  assert.match(pageSource, /uiStep === 1/)
  assert.match(composableSource, /uiStep\.value = 1/)
})

test('merchant form keeps license, legal, contact and settlement sections', () => {
  assert.match(pageSource, /merchantSettlement\.sectionLicense/)
  assert.match(pageSource, /merchantSettlement\.sectionLegal/)
  assert.match(pageSource, /merchantSettlement\.sectionContact/)
  assert.match(pageSource, /merchantSettlement\.sectionBank/)
  assert.match(pageSource, /form\.legal_name/)
  assert.match(pageSource, /form\.contact_name/)
  assert.match(pageSource, /form\.bank_account/)
})

test('merchant page asks for confirmation before submitting', () => {
  assert.match(pageSource, /merchantSettlement\.confirmBody/)
  assert.match(composableSource, /requestSubmit/)
  assert.match(composableSource, /confirmVisible\.value = true/)
})

test('merchant client calls settlement apply paths under wxapp', () => {
  assert.match(clientSource, /\/wxapp\/merchant\/basesetting/)
  assert.match(clientSource, /\/wxapp\/merchant\/type\/list/)
  assert.match(clientSource, /\/wxapp\/merchant\/settlementapply\/\$\{step\}/)
  assert.match(clientSource, /contact_name/)
  assert.match(clientSource, /bank_account_type/)
})

test('composable submits steps 1 through 3 sequentially', () => {
  assert.match(composableSource, /saveSettlementStep\(\s*1/)
  assert.match(composableSource, /saveSettlementStep\(\s*2/)
  assert.match(composableSource, /saveSettlementStep\(\s*3/)
})

test('merchant route requires site member login via auth middleware', () => {
  assert.match(authMiddlewareSource, /['"]\/merchant['"]/)
  assert.match(authMiddlewareSource, /localePath\(['"]\/account\/login['"]\)/)
  assert.match(authMiddlewareSource, /redirect:\s*to\.fullPath/)
})
