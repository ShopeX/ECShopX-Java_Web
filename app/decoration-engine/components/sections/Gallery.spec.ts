import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const rendererPath = path.resolve(
  process.cwd(),
  'app/decoration-engine/components/sections/Gallery.vue'
)
const registryPath = path.resolve(process.cwd(), 'app/plugins/decoration-registry.ts')
const schemaPath = path.resolve(process.cwd(), 'app/decoration-engine/schema/decoration-schema.json')

const read = (filePath: string) => fs.readFileSync(filePath, 'utf8')

describe('Gallery', () => {
  it('is registered in the decoration registry', () => {
    const registry = read(registryPath)
    expect(registry).toContain(
      "import Gallery from '~/decoration-engine/components/sections/Gallery.vue'"
    )
    expect(registry).toMatch(/gallery:\s*Gallery/)
  })

  it('resolves section and item settings through the shared schema', () => {
    const source = read(rendererPath)
    expect(source).toContain("resolveSectionSettings('gallery'")
    expect(source).toContain("block.type !== 'gallery-item'")
    expect(source).toContain('resolveBlockSettings')
    expect(source).toContain('data-section-type="gallery"')
  })

  it('lays each story out as media plus copy and flips them per item', () => {
    const source = read(rendererPath)
    expect(source).toContain('media_side')
    expect(source).toContain("'right'")
    expect(source).toContain('md:grid-cols-2')
    expect(source).toContain('md:order-2')
    expect(source).toContain("'text-right'")
    expect(source).toContain('alignmentClass(')
    expect(source).toContain('content_alignment')
    expect(source).toContain("'ml-auto'")
  })

  it('renders uploaded images or videos per item', () => {
    const source = read(rendererPath)
    expect(source).toContain("mediaType === 'video'")
    expect(source).toContain('<video')
    expect(source).toContain('playsinline')
    expect(source).not.toMatch(/<video[^>]*\sautoplay/)
    expect(source).toContain('<img')
    expect(source).toContain('gallery-play')
  })

  it('keeps video interaction out of the editor preview', () => {
    const source = read(rendererPath)
    expect(source).toContain('isPreview')
    expect(source).toContain('handlePlay')
  })

  it('renders loading and empty states', () => {
    const source = read(rendererPath)
    expect(source).toContain('decoration.brandStory.empty')
    expect(source).toContain('decoration.brandStory.itemEmpty')
    expect(source).toContain('items.length')
  })

  it('exposes the brand story schema', () => {
    const schema = JSON.parse(read(schemaPath)) as {
      sections: Record<string, Record<string, unknown>>
      blocks: Record<string, Record<string, unknown>>
    }
    expect(schema.sections.gallery).toMatchObject({
      title: { type: 'string' },
      header_alignment: { type: 'enum', default: 'left' },
      padding_top: { type: 'string' },
    })
    expect(schema.blocks['gallery-item']).toMatchObject({
      media_type: { type: 'enum', default: 'image' },
      media_side: { type: 'enum', default: 'left' },
      video_url: { type: 'string' },
      image: { type: 'string' },
    })
  })
})
