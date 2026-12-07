import { describe, expect, it } from 'vitest'
import { formatNearbyStoreDistance } from './formatNearbyStoreDistance'

describe('formatNearbyStoreDistance', () => {
  it('formats decimal kilometers to meters', () => {
    expect(formatNearbyStoreDistance('0.043700358314533255')).toBe('44m')
  })

  it('formats kilometers with one decimal', () => {
    expect(formatNearbyStoreDistance(1.26)).toBe('1.3km')
  })

  it('passes through labeled distance', () => {
    expect(formatNearbyStoreDistance('1.2km')).toBe('1.2km')
  })
})