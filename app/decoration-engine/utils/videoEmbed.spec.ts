import { describe, expect, it } from 'vitest'
import { resolveVideoEmbed } from './videoEmbed'

describe('resolveVideoEmbed', () => {
  it('rewrites youtube watch links into embed urls', () => {
    expect(resolveVideoEmbed('https://www.youtube.com/watch?v=lT_Uqo4zIVE&t=30')).toEqual({
      provider: 'youtube',
      src: 'https://www.youtube.com/embed/lT_Uqo4zIVE?rel=0',
    })
  })

  it('supports youtu.be, shorts and existing embed links', () => {
    expect(resolveVideoEmbed('https://youtu.be/lT_Uqo4zIVE')?.src).toBe(
      'https://www.youtube.com/embed/lT_Uqo4zIVE?rel=0'
    )
    expect(resolveVideoEmbed('https://www.youtube.com/shorts/abc123')?.src).toBe(
      'https://www.youtube.com/embed/abc123?rel=0'
    )
    expect(resolveVideoEmbed('https://www.youtube.com/embed/abc123')?.src).toBe(
      'https://www.youtube.com/embed/abc123?rel=0'
    )
  })

  it('rewrites vimeo links into the player url', () => {
    expect(resolveVideoEmbed('https://vimeo.com/658847848')?.src).toBe(
      'https://player.vimeo.com/video/658847848'
    )
    expect(resolveVideoEmbed('https://player.vimeo.com/video/658847848')?.src).toBe(
      'https://player.vimeo.com/video/658847848'
    )
  })

  it('passes other http(s) links through for custom players', () => {
    expect(resolveVideoEmbed('https://player.example.com/embed/1')).toEqual({
      provider: 'custom',
      src: 'https://player.example.com/embed/1',
    })
  })

  it('rejects empty, malformed and non-http links', () => {
    expect(resolveVideoEmbed('')).toBeNull()
    expect(resolveVideoEmbed('   ')).toBeNull()
    expect(resolveVideoEmbed('javascript:alert(1)')).toBeNull()
    expect(resolveVideoEmbed('not a link')).toBeNull()
    expect(resolveVideoEmbed('https://www.youtube.com/')).toBeNull()
  })
})
