import { describe, expect, it } from 'vitest'
import {
  canShowNearbyStoreConsult,
  resolveNearbyStoreConsultMode,
} from './nearbyStoreConsult'

describe('nearbyStoreConsult', () => {
  it('treats show_salesperson 0 as off', () => {
    expect(resolveNearbyStoreConsultMode({ show_salesperson: '0' })).toBeNull()
    expect(canShowNearbyStoreConsult({ show_salesperson: '0' } as any)).toBe(false)
  })

  it('accepts numeric 1 and 2 from api', () => {
    expect(resolveNearbyStoreConsultMode({ show_salesperson: 1 as any })).toBe('1')
    expect(resolveNearbyStoreConsultMode({ show_salesperson: 2 as any })).toBe('2')
  })

  it('requires qrcode url when deciding visibility', () => {
    expect(
      canShowNearbyStoreConsult({
        show_salesperson: '1',
        work_qrcode: 'https://example.com/qr.png',
      } as any)
    ).toBe(true)
    expect(canShowNearbyStoreConsult({ show_salesperson: '2' } as any)).toBe(false)
  })
})