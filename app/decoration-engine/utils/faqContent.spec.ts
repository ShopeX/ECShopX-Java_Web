import { describe, expect, it } from 'vitest'
import { normalizeFaqList, resolveFaqEntries } from './faqContent'

describe('normalizeFaqList', () => {
  it('reads the { data: { list } } envelope used by h5app endpoints', () => {
    const payload = {
      code: 200,
      data: {
        total: 2,
        list: [
          { id: '1', question: 'Q1', answer: 'A1', url: '' },
          { id: '2', question: 'Q2', answer: 'A2', url: '' },
        ],
      },
    }
    expect(normalizeFaqList(payload)).toEqual([
      { id: '1', question: 'Q1', answer: 'A1', url: '' },
      { id: '2', question: 'Q2', answer: 'A2', url: '' },
    ])
  })

  it('accepts a bare array and a nested data array', () => {
    expect(normalizeFaqList([{ question: 'Q', answer: 'A' }])).toHaveLength(1)
    expect(normalizeFaqList({ data: [{ question: 'Q', answer: 'A' }] })).toHaveLength(1)
  })

  it('falls back to legacy field names and drops entries without a question', () => {
    expect(
      normalizeFaqList({
        list: [
          { _id: 'a', title: 'Question from title', content: 'Answer from content' },
          { q: 'Question from q', a: 'Answer from a' },
          { answer: 'orphan answer' },
        ],
      })
    ).toEqual([
      { id: 'a', question: 'Question from title', answer: 'Answer from content', url: '' },
      { id: '2', question: 'Question from q', answer: 'Answer from a', url: '' },
    ])
  })

  it('returns an empty list for failed or malformed payloads', () => {
    expect(normalizeFaqList(null)).toEqual([])
    expect(normalizeFaqList(undefined)).toEqual([])
    expect(normalizeFaqList({ code: 500 })).toEqual([])
    expect(normalizeFaqList('oops')).toEqual([])
  })
})

describe('resolveFaqEntries', () => {
  const remote = [{ id: 'r', question: 'remote', answer: '', url: '' }]
  const fallback = [{ id: 'f', question: 'fallback', answer: '', url: '' }]

  it('prefers remote entries in auto mode', () => {
    expect(resolveFaqEntries({ source: 'auto', remote, fallback })).toEqual(remote)
  })

  it('falls back to configured entries when the api is empty', () => {
    expect(resolveFaqEntries({ source: 'auto', remote: [], fallback })).toEqual(fallback)
  })

  it('always uses configured entries when the source is config', () => {
    expect(resolveFaqEntries({ source: 'config', remote, fallback })).toEqual(fallback)
  })
})
