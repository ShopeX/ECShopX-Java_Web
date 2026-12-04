import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const source = readFileSync(
  path.resolve(process.cwd(), 'app/pages/account/components/AftersalesOrderCard.vue'),
  'utf8'
)
const zhCn = readFileSync(path.resolve(process.cwd(), 'app/locales/zh-CN.json'), 'utf8')

test('aftersales order card shows order id and apply time like order list header', () => {
  assert.match(source, /justify-between/)
  assert.match(source, /displayStatusText/)
  assert.match(source, /t\('de8076e6\.1e8dc2'\)/)
  assert.match(source, /order\.orderId/)
  assert.match(source, /t\('account\.aftersalesApplyTime'\)/)
  assert.match(source, /order\.applyTime/)
  assert.match(source, /v-if="order\.orderId"/)
  assert.match(source, /v-if="order\.applyTime"/)
})

test('zh-CN locale provides aftersales apply time label', () => {
  assert.match(zhCn, /"account\.aftersalesApplyTime"\s*:\s*"售后申请时间"/)
})
