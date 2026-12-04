export interface FaqEntry {
  id: string
  question: string
  answer: string
  url: string
}

/** 问答接口路径（后端未上线前由内容配置兜底），后端定稿只需改这里 */
export const FAQ_API_PATH = '/wxapp/faq/list'
export const FAQ_PAGE_SIZE = 100

type UnknownRecord = Record<string, unknown>

function asRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null
}

function pickString(item: UnknownRecord, keys: string[]): string {
  for (const key of keys) {
    const value = item[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number') return String(value)
  }
  return ''
}

function unwrapList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload
  const root = asRecord(payload)
  if (!root) return []
  const data = root.data ?? root.result ?? root
  if (Array.isArray(data)) return data
  const dataRecord = asRecord(data)
  if (!dataRecord) return []
  const list = dataRecord.list ?? dataRecord.rows ?? dataRecord.items ?? dataRecord.data
  return Array.isArray(list) ? list : []
}

/**
 * Normalizes the FAQ payload into renderable entries.
 * Tolerates `{ data: { list } }`, `{ list }`, `{ data: [] }` and bare arrays,
 * and the field aliases question|title|q / answer|content|a.
 */
export function normalizeFaqList(payload: unknown): FaqEntry[] {
  return unwrapList(payload)
    .map((raw, index) => {
      const item = asRecord(raw)
      if (!item) return null
      const question = pickString(item, ['question', 'title', 'q'])
      if (!question) return null
      const answer = pickString(item, ['answer', 'content', 'a'])
      const url = pickString(item, ['url', 'link_url', 'href'])
      const id = pickString(item, ['id', '_id', 'faq_id']) || String(index + 1)
      return { id, question, answer, url }
    })
    .filter((entry): entry is FaqEntry => entry !== null)
}

/** `auto` prefers api content and falls back to configured blocks; `config` ignores the api. */
export function resolveFaqEntries(options: {
  source: string
  remote: FaqEntry[]
  fallback: FaqEntry[]
}): FaqEntry[] {
  if (options.source !== 'config' && options.remote.length) {
    return options.remote
  }
  return options.fallback
}
