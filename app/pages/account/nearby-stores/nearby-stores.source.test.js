import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const pageSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/nearby-stores.vue'),
  'utf8'
)
const composableSource = readFileSync(
  resolve(process.cwd(), 'app/composables/useNearbyStores.ts'),
  'utf8'
)
const storeApiClientSource = readFileSync(
  resolve(process.cwd(), 'app/infrastructure/http/clients/StoreApiClient.ts'),
  'utf8'
)
const accountMenuSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/components/AccountMenu.vue'),
  'utf8'
)
const accountH5FilterBarSource = readFileSync(
  resolve(process.cwd(), 'app/pages/account/components/AccountH5FilterBar.vue'),
  'utf8'
)

describe('nearby stores api client', () => {
  it('targets the miniapp distributor list and category endpoints', () => {
    expect(storeApiClientSource).toContain('/wxapp/distributor/list')
    expect(storeApiClientSource).toContain('skipDistributorId: true')
    expect(storeApiClientSource).toContain('/wxapp/distributor/category/list')
    expect(storeApiClientSource).toContain('getNearbyStoreList')
    expect(storeApiClientSource).toContain('getStoreCategoryList')
  })

  it('keeps miniapp nearby list query contract', () => {
    expect(storeApiClientSource).toContain('search_type')
    expect(storeApiClientSource).toContain('distributor_category_id')
    expect(storeApiClientSource).toContain('exclude_distributor_id')
    expect(storeApiClientSource).toContain('bind')
  })
})

describe('nearby stores composable', () => {
  it('mirrors miniapp pagination and dedupe rules', () => {
    expect(composableSource).toContain('uniqByDistributor')
    expect(composableSource).toContain('mergeUniqueAppend')
    expect(composableSource).toContain('PAGE_SIZE')
    expect(composableSource).toContain('search_type: 2')
    expect(composableSource).toContain('type: 1')
    expect(composableSource).toContain('sort_type: 1')
  })

  it('pins bound shop first and excludes it from the normal list', () => {
    expect(composableSource).toContain('bind: 1')
    expect(composableSource).toContain('isBinddingShop: true')
    expect(composableSource).toContain('exclude_distributor_id')
    expect(composableSource).toContain('excludeBindingDistributorId')
    expect(composableSource).toContain('normalizeNearbyStoreRegionParams')
  })

  it('guards stale responses and degrades geolocation silently', () => {
    expect(composableSource).toContain('fetchGeneration')
    expect(composableSource).toContain('navigator.geolocation.getCurrentPosition')
    expect(composableSource).toContain('PERMISSION_DENIED')
    expect(composableSource).toContain('locationDenied.value = false')
    expect(composableSource).toContain('locationDenied')
  })
})

describe('nearby stores page', () => {
  it('uses the account shell and nearby stores composable', () => {
    expect(pageSource).toContain('data-testid="account-nearby-stores-page"')
    expect(pageSource).toContain('AccountMenu')
    expect(pageSource).toContain('AccountH5FilterBar')
    expect(pageSource).toContain('useNearbyStores')
    expect(pageSource).toContain('useRegion')
  })

  it('renders search, category, region filters and store cards', () => {
    expect(pageSource).toContain('nearby-stores-search-input')
    expect(pageSource).toContain('nearby-stores-category-select')
    expect(pageSource).toContain('nearby-stores-region-trigger')
    expect(pageSource).toContain('nearby-stores-category-clear')
    expect(pageSource).toContain('nearby-stores-region-clear')
    expect(pageSource).toContain('clearRegionSelection')
    expect(pageSource).toContain('nearby-stores-province-select')
    expect(pageSource).toContain('NearbyStoreFilterDropdown')
    expect(pageSource).toContain('formatNearbyStoreDistance')
    expect(pageSource).toContain('nearby-stores-location-auth-hint')
    expect(pageSource).toContain('nearby-stores-city-select')
    expect(pageSource).toContain('nearby-stores-district-select')
    expect(pageSource).toContain('nearby-stores-region-confirm')
    expect(pageSource).toContain('handleRegionConfirm')
    expect(pageSource).toContain('nearby-stores-empty')
    expect(pageSource).toContain('nearby-stores-load-more')
    expect(pageSource).toContain('tel:')
    expect(pageSource).toContain('uri.amap.com/marker')
  })

  it('loads next page on sentinel intersection', () => {
    expect(pageSource).toContain('IntersectionObserver')
    expect(pageSource).toContain('sentinelRef')
    expect(pageSource).toContain('loadMore')
  })

  it('keeps miniapp consult affordances gated by show_salesperson switch', () => {
    expect(pageSource).toContain('canShowNearbyStoreConsult')
    expect(pageSource).toContain('resolveNearbyStoreConsultMode')
    expect(pageSource).toContain('handleConsult')
    expect(pageSource).toContain('nearby-store-consult-')
    expect(pageSource).toContain('nearby-stores-consult-qrcode')
  })
})

describe('account menu entry', () => {
  it('links nearby stores from the member center menus', () => {
    expect(accountMenuSource).toContain('/account/nearby-stores')
    expect(accountH5FilterBarSource).toContain('/account/nearby-stores')
  })
})
