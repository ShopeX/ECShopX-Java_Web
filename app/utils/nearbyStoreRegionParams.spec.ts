import { describe, expect, it } from 'vitest'
import { normalizeNearbyStoreRegionParams } from './nearbyStoreRegionParams'

describe('normalizeNearbyStoreRegionParams', () => {
  it('maps municipality-only selection to city', () => {
    expect(normalizeNearbyStoreRegionParams('上海市', '', '')).toEqual({
      city: '上海市',
    })
  })

  it('drops duplicate municipality province when city matches', () => {
    expect(normalizeNearbyStoreRegionParams('上海市', '上海市', '河东区')).toEqual({
      city: '上海市',
      area: '河东区',
    })
  })

  it('keeps normal province-city-area', () => {
    expect(normalizeNearbyStoreRegionParams('广东省', '广州市', '天河区')).toEqual({
      province: '广东省',
      city: '广州市',
      area: '天河区',
    })
  })
})