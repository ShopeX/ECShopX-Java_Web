<template>
  <section
    ref="rootRef"
    class="w-full deco-reveal"
    :class="[sectionThemeClasses, { 'is-inview': isRevealed }]"
    :style="sectionStyle"
    data-section-type="benefit-cards"
  >
    <div :class="innerClasses">
      <div class="mb-8 space-y-2 md:mb-10">
        <h2
          v-if="settings.title"
          class="font-['Noto_Sans_SC'] text-[28px] font-normal leading-tight text-[var(--section-foreground)] md:text-[40px]"
          v-html="settings.title"
        />
        <div
          v-if="settings.subtitle"
          class="max-w-[640px] text-sm text-[var(--section-foreground)]/70 md:text-base"
          v-html="settings.subtitle"
        />
      </div>

      <div v-if="items.length" class="deco-stagger flex gap-4 overflow-x-auto pb-2 md:gap-5">
        <DecorationBlockHost
          v-for="(item, index) in items"
          :key="item.id"
          :section-id="sectionId"
          :block-id="item.id"
          root-class="deco-stagger-item shrink-0"
          :root-style="{ '--deco-delay': `${Math.min(index, 8) * 70}ms` }"
        >
          <component
            :is="resolveItemTag(item.link)"
            :href="resolveItemHref(item.link)"
            :target="resolveItemTarget(item.link)"
            :rel="resolveItemRel(item.link)"
            class="deco-card-lift group/card block w-[220px] overflow-hidden rounded-2xl bg-[var(--section-foreground)]/[0.04]"
            @click="handleItemClick($event, item.id)"
          >
            <div class="deco-media-zoom aspect-[4/3] overflow-hidden bg-neutral-200">
              <img
                v-if="item.image"
                :src="item.image"
                :alt="item.alt"
                class="h-full w-full object-cover transition duration-500 group-hover/card:scale-105"
              />
              <div
                v-else
                class="flex h-full w-full items-center justify-center text-xs text-neutral-400"
              >
                {{ t('8cac7342.cc2e46') }}
              </div>
            </div>
            <div class="space-y-2 p-4">
              <div
                v-if="item.title"
                class="text-[15px] font-medium leading-snug text-[var(--section-foreground)]"
                v-html="item.title"
              />
              <div
                v-if="item.desc"
                class="text-sm leading-relaxed text-[var(--section-foreground)]/65"
                v-html="item.desc"
              />
              <div
                v-if="item.buttonText"
                class="pt-1 text-sm text-[var(--section-foreground)] underline-offset-4 group-hover/card:underline"
                v-html="item.buttonText"
              />
            </div>
          </component>
        </DecorationBlockHost>
      </div>

      <div
        v-else
        class="flex min-h-[180px] items-center justify-center rounded-xl border border-dashed border-neutral-300 text-sm text-neutral-400"
      >
        {{ t('8cac7342.cc2e46') }}
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { DecorationSection } from '~/decoration-engine/types/decoration'
import { useDecorationPreview } from '~/decoration-engine/composables/useDecorationPreview'
import {
  resolveSectionColorScheme,
  resolveSectionPaddingClass,
} from '~/decoration-engine/utils/sectionAppearance'
import {
  createDecorationLinkResolver,
  normalizeDecorationLink,
  type DecorationLinkValue,
} from '~/decoration-engine/utils/resolveDecorationLink'
import { resolveBlockSettings, resolveSectionSettings } from '~/decoration-engine/utils/resolveSettings'
import { useDecorationReveal } from '~/decoration-engine/composables/useDecorationReveal'

const props = defineProps<{
  section: DecorationSection
  sectionId: string
  isPreview?: boolean
}>()

const { t } = useI18n()
const localePath = useLocalePath()
const linkResolver = createDecorationLinkResolver((path) => localePath(path as any))
const generatedKeyPattern = /^[a-f0-9]{8}\.[a-f0-9]{6}$/
const { focusBlock } = useDecorationPreview()
const { rootRef, isRevealed } = useDecorationReveal()

function translateIfGeneratedKey(value: string) {
  return generatedKeyPattern.test(value) ? t(value) : value
}

const settings = computed(() => {
  const raw = resolveSectionSettings('benefit-cards', props.section.settings)
  return {
    title: translateIfGeneratedKey(String(raw.title || '')),
    subtitle: translateIfGeneratedKey(String(raw.subtitle || '')),
    fullWidth: raw.full_width === true,
  }
})

const items = computed(() =>
  (props.section.block_order || [])
    .map((blockId) => {
      const block = props.section.blocks?.[blockId]
      if (!block || block.disabled || block.type !== 'benefit-item') return null
      const s = resolveBlockSettings(block.type, block.settings)
      return {
        id: blockId,
        image: String(s.image || ''),
        title: translateIfGeneratedKey(String(s.title || '')),
        desc: translateIfGeneratedKey(String(s.desc || '')),
        buttonText: translateIfGeneratedKey(String(s.button_text || '')),
        link: normalizeDecorationLink(s.link as DecorationLinkValue),
        alt: translateIfGeneratedKey(String(s.title || ''))
          .replace(/<[^>]+>/g, ' ')
          .trim(),
      }
    })
    .filter(Boolean)
)

const sectionThemeClasses = computed(() => [
  'text-[var(--section-foreground)]',
  resolveSectionPaddingClass(
    resolveSectionSettings('benefit-cards', props.section.settings).padding_top,
    'top'
  ),
  resolveSectionPaddingClass(
    resolveSectionSettings('benefit-cards', props.section.settings).padding_bottom,
    'bottom'
  ),
])

const innerClasses = computed(() => [
  settings.value.fullWidth ? 'w-full px-5 md:px-8' : 'mx-auto max-w-[1200px] px-5 md:px-8',
])

const sectionStyle = computed(() => {
  const scheme = resolveSectionColorScheme(
    resolveSectionSettings('benefit-cards', props.section.settings).color_scheme
  )
  return {
    '--section-background': scheme.background,
    '--section-foreground': scheme.foreground,
    backgroundColor: 'var(--section-background)',
  }
})

const resolveItemTag = (link?: Record<string, unknown>) =>
  linkResolver.resolveHref(link as DecorationLinkValue, { preview: props.isPreview }) &&
  !props.isPreview
    ? 'a'
    : 'div'

const resolveItemHref = (link?: Record<string, unknown>) =>
  linkResolver.resolveHref(link as DecorationLinkValue, { preview: props.isPreview })

const resolveItemTarget = (link?: Record<string, unknown>) =>
  linkResolver.isExternalHref(link as DecorationLinkValue, { preview: props.isPreview })
    ? '_blank'
    : undefined

const resolveItemRel = (link?: Record<string, unknown>) =>
  linkResolver.isExternalHref(link as DecorationLinkValue, { preview: props.isPreview })
    ? 'noopener noreferrer'
    : undefined

const handleItemClick = (event: MouseEvent, blockId: string) => {
  if (!props.isPreview) return
  event.preventDefault()
  event.stopPropagation()
  focusBlock(props.sectionId, blockId)
}
</script>
