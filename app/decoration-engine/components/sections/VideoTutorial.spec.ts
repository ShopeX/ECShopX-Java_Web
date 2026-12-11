import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const rendererPath = path.resolve(
  process.cwd(),
  'app/decoration-engine/components/sections/VideoTutorial.vue'
)
const registryPath = path.resolve(process.cwd(), 'app/plugins/decoration-registry.ts')
const schemaPath = path.resolve(
  process.cwd(),
  'app/decoration-engine/schema/decoration-schema.json'
)

const read = (filePath: string) => fs.readFileSync(filePath, 'utf8')

describe('VideoTutorial', () => {
  it('is registered in the decoration registry', () => {
    const registry = read(registryPath)
    expect(registry).toContain("import VideoTutorial from '~/decoration-engine/components/sections/VideoTutorial.vue'")
    expect(registry).toMatch(/'video-tutorial':\s*VideoTutorial/)
  })

  it('resolves its settings through the shared schema', () => {
    const source = read(rendererPath)
    expect(source).toContain("resolveSectionSettings('video-tutorial'")
    expect(source).toContain("block.type !== 'video-tutorial-item'")
    expect(source).toContain('resolveBlockSettings')
    expect(source).toContain('data-section-type="video-tutorial"')
  })

  it('renders uploaded mp4 playback with metadata preload and no autoplay', () => {
    const source = read(rendererPath)
    expect(source).toContain('controls')
    expect(source).toContain('playsinline')
    expect(source).toContain('preload="metadata"')
    expect(source).toContain(':poster')
    expect(source).not.toMatch(/<video[^>]*\sautoplay/)
    expect(source).not.toContain('loop')
  })

  it('renders embedded providers through a sandboxed iframe', () => {
    const source = read(rendererPath)
    expect(source).toContain('resolveVideoEmbed')
    expect(source).toContain('<iframe')
    expect(source).toContain('allowfullscreen')
    expect(source).toContain('loading="lazy"')
    expect(source).toContain('referrerpolicy')
    expect(source).toContain("video_source")
    expect(source).toContain("'pointer-events-none': isPreview")
  })

  it('supports the configured aspect ratio and column layout', () => {
    const source = read(rendererPath)
    expect(source).toContain('aspect_ratio')
    expect(source).toContain('aspect-video')
    expect(source).toContain('aspect-[4/3]')
    expect(source).toContain('aspect-square')
    expect(source).toContain('columns')
    expect(source).toContain('md:grid-cols-')
  })

  it('keeps an empty state for sections and for items without media', () => {
    const source = read(rendererPath)
    expect(source).toContain('decoration.videoTutorial.empty')
    expect(source).toContain('decoration.videoTutorial.itemEmpty')
    expect(source).toContain('items.length')
    expect(source).toContain('videoUrl')
  })

  it('wraps every item in the block host so preview selection works', () => {
    const source = read(rendererPath)
    expect(source).toContain('DecorationBlockHost')
    expect(source).toContain(':block-id="item.id"')
    expect(source).not.toContain('focusBlock(')
  })

  it('normalizes the section settings in the exported schema', () => {
    const schema = JSON.parse(read(schemaPath)) as {
      sections: Record<string, Record<string, unknown>>
      blocks: Record<string, Record<string, unknown>>
    }
    expect(schema.sections['video-tutorial']).toMatchObject({
      columns: { type: 'number', default: 2 },
      aspect_ratio: { type: 'enum', default: '16:9' },
      content_alignment: { type: 'enum', default: 'left' },
    })
    expect(schema.blocks['video-tutorial-item']).toMatchObject({
      video_source: { type: 'enum', default: 'upload' },
      video_url: { type: 'string', default: '' },
      embed_url: { type: 'string', default: '' },
      poster_url: { type: 'string', default: '' },
    })
  })
})
