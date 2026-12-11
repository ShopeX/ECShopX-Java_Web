import { describe, expect, it } from 'vitest'
import {
  getApiCountryCodeByLocale,
  NON_DEFAULT_LOCALE_CODES,
  normalizeLocaleCode,
} from './localeConfig'

describe('localeConfig zhtw/ja/ru/ko support', () => {
  it('maps zhtw locale to zh-TW api country code', () => {
    expect(getApiCountryCodeByLocale('zhtw')).toBe('zh-TW')
    expect(getApiCountryCodeByLocale('ZHTW')).toBe('zh-TW')
  })

  it('maps ja/ru locales to ja-JP/ru-RU api country codes', () => {
    expect(getApiCountryCodeByLocale('ja')).toBe('ja-JP')
    expect(getApiCountryCodeByLocale('ru')).toBe('ru-RU')
  })

  it('maps ko aliases to ko-KR api country code', () => {
    expect(getApiCountryCodeByLocale('ko')).toBe('ko-KR')
    expect(getApiCountryCodeByLocale('ko-KR')).toBe('ko-KR')
    expect(getApiCountryCodeByLocale('ko_KR')).toBe('ko-KR')
    expect(getApiCountryCodeByLocale('kr')).toBe('ko-KR')
    expect(getApiCountryCodeByLocale('KR')).toBe('ko-KR')
  })

  it('includes zhtw/ja/ru/ko in non-default locale codes', () => {
    expect(NON_DEFAULT_LOCALE_CODES).toContain('zhtw')
    expect(NON_DEFAULT_LOCALE_CODES).toContain('ja')
    expect(NON_DEFAULT_LOCALE_CODES).toContain('ru')
    expect(NON_DEFAULT_LOCALE_CODES).toContain('ko')
  })

  it('normalizes exact zhtw codes without stripping as a region tag', () => {
    expect(normalizeLocaleCode('zhtw')).toBe('zhtw')
  })

  it('normalizes ko-KR / ko_KR / kr aliases to ko', () => {
    expect(normalizeLocaleCode('ko')).toBe('ko')
    expect(normalizeLocaleCode('ko-KR')).toBe('ko')
    expect(normalizeLocaleCode('ko_KR')).toBe('ko')
    expect(normalizeLocaleCode('kr')).toBe('ko')
  })

  it('keeps existing locale mappings', () => {
    expect(getApiCountryCodeByLocale('zh')).toBe('zh-CN')
    expect(getApiCountryCodeByLocale('en')).toBe('en-CN')
    expect(getApiCountryCodeByLocale('ar')).toBe('ar-SA')
  })
})
