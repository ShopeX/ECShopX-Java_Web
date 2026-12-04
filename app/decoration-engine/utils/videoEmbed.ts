export type ResolvedVideoEmbed = {
  provider: 'youtube' | 'vimeo' | 'custom'
  src: string
}

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
])

const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'])

function parseUrl(raw: string): URL | null {
  const value = raw.trim()
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    return url
  } catch {
    return null
  }
}

function youtubeEmbedId(url: URL): string {
  const host = url.hostname.toLowerCase()
  if (host === 'youtu.be') {
    return url.pathname.split('/').filter(Boolean)[0] || ''
  }
  const segments = url.pathname.split('/').filter(Boolean)
  if (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live') {
    return segments[1] || ''
  }
  return url.searchParams.get('v') || ''
}

function vimeoEmbedId(url: URL): string {
  const segments = url.pathname.split('/').filter(Boolean)
  const candidate = segments[0] === 'video' ? segments[1] : segments[0]
  return /^\d+$/.test(candidate || '') ? candidate : ''
}

/**
 * Normalizes a third-party video link into an embeddable iframe src.
 * Known providers (YouTube / Vimeo) are rewritten to their player URLs;
 * any other http(s) link is passed through so custom players keep working.
 */
export function resolveVideoEmbed(raw: string): ResolvedVideoEmbed | null {
  const url = parseUrl(raw)
  if (!url) return null

  const host = url.hostname.toLowerCase()

  if (YOUTUBE_HOSTS.has(host)) {
    const id = youtubeEmbedId(url)
    if (!id) return null
    return { provider: 'youtube', src: `https://www.youtube.com/embed/${id}?rel=0` }
  }

  if (VIMEO_HOSTS.has(host)) {
    const id = vimeoEmbedId(url)
    if (!id) return null
    return { provider: 'vimeo', src: `https://player.vimeo.com/video/${id}` }
  }

  return { provider: 'custom', src: url.toString() }
}
