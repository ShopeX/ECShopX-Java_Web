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
const merchantAuthSource = readFileSync(path.resolve(cwd, 'app/utils/merchantAuth.ts'), 'utf8')

test('merchant page uses three-step wizard with preview on step 3', () => {
  assert.match(pageSource, /uiStep === 3/)
  assert.match(pageSource, /merchantSettlement\.step3/)
  assert.match(pageSource, /MerchantPreviewField/)
  assert.match(stepNavSource, /mobileSteps/)
})

test('merchant page requires settlement account login before wizard', () => {
  assert.match(pageSource, /merchantSettlement\.loginTitle/)
  assert.match(pageSource, /isMerchantLoggedIn/)
  assert.match(pageSource, /sendLoginCode/)
  assert.match(composableSource, /merchant_login/)
  assert.match(composableSource, /merchantSettlementApiClient\.login/)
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

test('merchant client uses separate merchant token and settlement apply paths', () => {
  assert.match(clientSource, /\/wxapp\/merchant\/login/)
  assert.match(clientSource, /\/wxapp\/merchant\/basesetting/)
  assert.match(clientSource, /\/wxapp\/goods\/category/)
  assert.match(clientSource, /is_main_category:\s*true/)
  assert.match(clientSource, /main_category_selection/)
  assert.match(clientSource, /\/wxapp\/merchant\/settlementapply\/\$\{step\}/)
  assert.match(clientSource, /skipAuth:\s*true/)
  assert.match(clientSource, /getMerchantSessionToken/)
  assert.match(clientSource, /setMerchantSessionToken/)
  assert.match(clientSource, /Bearer \$\{token\}/)
  assert.match(clientSource, /contact_name/)
  assert.match(clientSource, /bank_account_type/)
  assert.match(merchantAuthSource, /merchant_settlement_token/)
})

test('merchant certificate upload uses merchant espier token endpoint', () => {
  const uploadClientSource = readFileSync(
    path.resolve(cwd, 'app/infrastructure/http/clients/UploadApiClient.ts'),
    'utf8'
  )
  const imageUploadSource = readFileSync(
    path.resolve(cwd, 'app/pages/merchant/components/MerchantImageUpload.vue'),
    'utf8'
  )
  assert.match(uploadClientSource, /\/wxapp\/merchant\/espier\/image_upload_token/)
  assert.match(uploadClientSource, /authMode === 'merchant'/)
  assert.match(uploadClientSource, /getMerchantSessionToken/)
  assert.match(imageUploadSource, /authMode:\s*['"]merchant['"]/)
})

test('merchant page uses UTree for level 2/3 management categories', () => {
  assert.match(pageSource, /MerchantCategoryCascader/)
  assert.match(pageSource, /setMainCategorySelection/)
  assert.match(pageSource, /update:selection/)
  assert.match(composableSource, /main_category_selection/)
  assert.match(composableSource, /setMainCategorySelection/)
  assert.match(clientSource, /getMerchantCategoryTree/)
})

test('merchant category tree uses Nuxt UI UTree with propagate select', () => {
  const cascaderSource = readFileSync(
    path.resolve(cwd, 'app/pages/merchant/components/MerchantCategoryCascader.vue'),
    'utf8'
  )
  assert.match(cascaderSource, /UTree/)
  assert.match(cascaderSource, /propagate-select/)
  assert.match(cascaderSource, /bubble-select/)
  assert.match(cascaderSource, /selectionFromTreeItems/)
})

test('composable submits steps 1 through 3 sequentially', () => {
  assert.match(composableSource, /saveSettlementStep\(\s*1/)
  assert.match(composableSource, /saveSettlementStep\(\s*2/)
  assert.match(composableSource, /saveSettlementStep\(\s*3/)
})

test('merchant route does not require site member login via auth middleware', () => {
  assert.doesNotMatch(authMiddlewareSource, /['"]\/merchant['"]/)
  assert.match(authMiddlewareSource, /localePath\(['"]\/account\/login['"]\)/)
})
