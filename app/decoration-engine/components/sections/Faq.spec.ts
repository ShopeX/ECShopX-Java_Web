import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const rendererPath = path.resolve(process.cwd(), 'app/decoration-engine/components/sections/Faq.vue')
const registryPath = path.resolve(process.cwd(), 'app/plugins/decoration-registry.ts')
const schemaPath = path.resolve(process.cwd(), 'app/decoration-engine/schema/decoration-schema.json')

const read = (filePath: string) => fs.readFileSync(filePath, 'utf8')

describe('Faq', () => {
  it('is registered in the decoration registry', () => {
    const registry = read(registryPath)
    expect(registry).toContain("import Faq from '~/decoration-engine/components/sections/Faq.vue'")
    expect(registry).toMatch(/faq:\s*Faq/)
  })

  it('resolves section and fallback block settings through the shared schema', () => {
    const source = read(rendererPath)
    expect(source).toContain("resolveSectionSettings('faq'")
    expect(source).toContain("block.type !== 'faq-item'")
    expect(source).toContain('resolveBlockSettings')
    expect(source).toContain('data-section-type="faq"')
  })

  it('supports link rows and expanding rows', () => {
    const source = read(rendererPath)
    expect(source).toContain('display_mode')
    expect(source).toContain("'link'")
    expect(source).toContain("'expand'")
    expect(source).toContain('aria-expanded')
    expect(source).toContain('aria-controls')
    expect(source).toContain('prefers-reduced-motion')
  })

  it('resolves per-item links and skips navigation in preview', () => {
    const source = read(rendererPath)
    expect(source).toContain('createDecorationLinkResolver')
    expect(source).toContain('normalizeDecorationLink')
    expect(source).toContain('isPreview')
    expect(source).toContain('faq-arrow')
  })

  it('reads api content first and falls back to configured blocks', () => {
    const source = read(rendererPath)
    const composable = read(
      path.resolve(process.cwd(), 'app/decoration-engine/composables/useFaqData.ts')
    )
    const contentUtil = read(path.resolve(process.cwd(), 'app/decoration-engine/utils/faqContent.ts'))

    expect(source).toContain('useFaqData')
    expect(source).toContain('resolveFaqEntries')
    expect(source).toContain('content_source')
    expect(composable).toContain('FAQ_API_PATH')
    expect(composable).toContain('normalizeFaqList')
    expect(contentUtil).toContain('FAQ_API_PATH')
  })

  it('renders loading and empty states', () => {
    const source = read(rendererPath)
    expect(source).toContain('decoration.faq.empty')
    expect(source).toContain('decoration.faq.loading')
    expect(source).toContain('isPending')
  })

  it('exposes the faq settings in the exported schema', () => {
    const schema = JSON.parse(read(schemaPath)) as {
      sections: Record<string, Record<string, unknown>>
      blocks: Record<string, Record<string, unknown>>
    }
    expect(schema.sections.faq).toMatchObject({
      display_mode: { type: 'enum', default: 'expand' },
      content_source: { type: 'enum', default: 'auto' },
      header_alignment: { type: 'enum', default: 'center' },
      default_open_first: { type: 'boolean', default: false },
    })
    expect(schema.blocks['faq-item']).toMatchObject({
      question: { type: 'string', default: '' },
      answer: { type: 'string', default: '' },
      link: { type: 'object' },
    })
  })
})
