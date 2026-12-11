import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import test from 'node:test'

const source = stripTypeScriptTypes(
  readFileSync(new URL('./useUserCoupons.ts', import.meta.url), 'utf8')
).replace(/^import[\s\S]*?from ['"][^'"]+['"]\s*$/gm, '')
  .replace('export function useUserCoupons', 'function useUserCoupons')

function setup(getUserCardList) {
  return new Function('ref', 'computed', 'couponApiClient', 'UserCardTransformer',
    `${source}; return useUserCoupons()`
  )(
    (value) => ({ value }),
    (getter) => ({ get value() { return getter() } }),
    { getUserCardList },
    { toUserCardList: (data) => data.list || data }
  )
}

test('member wallet includes shop coupons and all statuses from later pages', async () => {
  const calls = []
  const firstPage = Array.from({ length: 50 }, (_, id) => ({ id, usable: true }))
  const shopCoupon = { id: 441, usable: true }
  const usedCoupon = { id: 442, usable: false }
  const wallet = setup(async (params) => {
    calls.push(params)
    assert.equal(params?.scope_type, 'all')
    assert.equal(params?.status, 'all')
    return { data: { list: params.page === 1 ? firstPage : [shopCoupon, usedCoupon], total_count: '52' } }
  })
  await wallet.fetchCoupons()
  assert.equal(wallet.error.value, null)
  assert.deepEqual(calls.map((p) => p.page), [1, 2])
  assert.equal(wallet.availableList.value.length, 51)
  assert.deepEqual(wallet.unavailableList.value, [usedCoupon])
  assert.ok(wallet.coupons.value.includes(shopCoupon))
  assert.equal(wallet.loading.value, false)
})

test('empty wallet stops after the first page', async () => {
  let calls = 0
  const wallet = setup(async () => {
    calls += 1
    return { list: [], total_count: 0 }
  })
  await wallet.fetchCoupons()
  assert.equal(calls, 1)
  assert.deepEqual(wallet.coupons.value, [])
  assert.equal(wallet.loading.value, false)
})

test('an empty page stops pagination even if the reported total is stale', async () => {
  const pages = []
  const wallet = setup(async ({ page }) => {
    pages.push(page)
    return { list: page === 1 ? [{ id: 441, usable: true }] : [], total_count: 3 }
  })
  await wallet.fetchCoupons()
  assert.deepEqual(pages, [1, 2])
  assert.equal(wallet.coupons.value[0].id, 441)
})

test('a failed later page preserves the previous complete wallet and permits retry', async () => {
  let fail = false
  const failure = new Error('page unavailable')
  const wallet = setup(async ({ page }) => {
    if (fail && page === 2) throw failure
    return { list: [{ id: page, usable: true }], total_count: fail ? 2 : 1 }
  })
  await wallet.fetchCoupons()
  const previous = wallet.coupons.value
  fail = true
  await wallet.fetchCoupons()
  assert.equal(wallet.error.value, failure)
  assert.equal(wallet.coupons.value, previous)
  assert.equal(wallet.loading.value, false)
  fail = false
  await wallet.fetchCoupons()
  assert.equal(wallet.error.value, null)
  assert.equal(wallet.coupons.value.length, 1)
})

test('legacy responses without a total still load subsequent full pages', async () => {
  const pages = []
  const wallet = setup(async ({ page }) => {
    pages.push(page)
    return { list: page === 1 ? Array.from({ length: 50 }, (_, id) => ({ id })) : [{ id: 441 }] }
  })
  await wallet.fetchCoupons()
  assert.deepEqual(pages, [1, 2])
  assert.equal(wallet.coupons.value.length, 51)
})
