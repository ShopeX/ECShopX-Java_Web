import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import test from 'node:test'

function loadStores() {
  const source = stripTypeScriptTypes(readFileSync(new URL('./user.ts', import.meta.url), 'utf8'))
    .replace(/^import .*$/gm, '')
    .replace('export const useUserStore', 'const useUserStore')
  let calls = 0
  const options = new Function('defineStore', 'authApiClient', 'AuthTransformer', `${source}; return useUserStore`)(
    (_name, config) => config,
    { getUserInfo: async () => {
      const id = ++calls
      await new Promise(setImmediate)
      return { user_id: id, mobile: `account-${id}` }
    } },
    { toUserInfoModel: (data) => data }
  )
  const makeStore = () => {
    const store = { token: 'test-session', userInfo: null, isLoggedIn: true }
    for (const [name, method] of Object.entries(options.actions)) store[name] = method.bind(store)
    return store
  }
  return { makeStore, getCalls: () => calls }
}

test('concurrent SSR stores each restore their own account label', async () => {
  const { makeStore, getCalls } = loadStores()
  const first = makeStore()
  const second = makeStore()
  await Promise.all([first.fetchUserInfo(), second.fetchUserInfo()])
  assert.equal(getCalls(), 2)
  assert.equal(first.userInfo?.mobile, 'account-1')
  assert.equal(second.userInfo?.mobile, 'account-2')
})

test('requests within one store share a fetch and allow subsequent refreshes', async () => {
  const { makeStore, getCalls } = loadStores()
  const store = makeStore()
  await Promise.all([store.fetchUserInfo(), store.fetchUserInfo()])
  assert.equal(getCalls(), 1)
  assert.equal(store.userInfo.mobile, 'account-1')
  await store.fetchUserInfo()
  assert.equal(getCalls(), 2)
  assert.equal(store.userInfo.mobile, 'account-2')
})
