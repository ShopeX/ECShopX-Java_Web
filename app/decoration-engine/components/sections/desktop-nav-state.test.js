import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import test from 'node:test'

const source = readFileSync(new URL('./DecorationHeaderDesktopNav.vue', import.meta.url), 'utf8')
const script = stripTypeScriptTypes(source.match(/<script setup lang="ts">([\s\S]*?)<\/script>/)[1])

function navigation() {
  const tasks = new Map()
  let id = 0
  const props = { items: [{ id: 1, children: [{}] }, { id: 2, children: [{}] }, { id: 3, children: [] }] }
  const events = []
  const state = new Function('props', 'ref', 'emit', 'setTimeout', 'clearTimeout', `
    ${script.slice(script.indexOf('const openId ='), script.indexOf('onMounted('))}
    return {openId, openItem, scheduleClose, closeMenu}
  `)(props, value => ({ value }), (...args) => events.push(args), fn => {
    tasks.set(++id, fn)
    return id
  }, key => tasks.delete(key))
  return { ...state, events, flush: () => { for (const fn of tasks.values()) fn(); tasks.clear() } }
}

test('moving to a leaf menu clears the previous submenu and its active state', () => {
  const nav = navigation()
  nav.openItem(1)
  nav.openItem(3)
  assert.equal(nav.openId.value, null)
  assert.deepEqual(nav.events.at(-1), ['open-change', false])
})

test('entering another submenu cancels the old pending close', () => {
  const nav = navigation()
  nav.openItem(1)
  nav.scheduleClose()
  nav.openItem(2)
  nav.flush()
  assert.equal(nav.openId.value, 2)
})

test('moving into the submenu keeps it open without repeated open events', () => {
  const nav = navigation()
  nav.openItem(1)
  nav.scheduleClose()
  nav.openItem(1)
  nav.flush()
  assert.equal(nav.openId.value, 1)
  assert.equal(nav.events.length, 1)
})

test('leaving closes the panel; immediate close also cancels timers', () => {
  const nav = navigation()
  nav.openItem(1)
  nav.scheduleClose()
  nav.flush()
  assert.equal(nav.openId.value, null)
  nav.openItem(2)
  nav.scheduleClose()
  nav.closeMenu()
  nav.flush()
  assert.equal(nav.openId.value, null)
  assert.equal(nav.events.filter(event => event[1] === false).length, 2)
})
