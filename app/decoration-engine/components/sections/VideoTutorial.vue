<template>
  <section
    ref="rootRef"
    class="w-full deco-reveal"
    :class="[sectionThemeClasses, { 'is-inview': isRevealed }]"
    :style="sectionStyle"
    data-section-type="video-tutorial"
  >
    <div :class="innerClasses">
      <div class="mb-8 space-y-2 md:mb-10" :class="headerClasses">
        <h2
          v-if="settings.title"
          class="font-['Noto_Sans_SC'] text-[28px] font-semibold leading-tight text-[var(--section-foreground)] md:text-[40px]"
          v-html="settings.title"
        />
        <div
          v-if="settings.subtitle"
          class="max-w-[640px] text-sm text-[var(--section-foreground)]/65 md:text-base"
          v-html="settings.subtitle"
        />
      </div>

      <div v-if="items.length" class="deco-stagger grid gap-6 md:gap-8" :class="gridColumnsClass">
        <DecorationBlockHost
          v-for="(item, index) in items"
          :key="item.id"
          :section-id="sectionId"
          :block-id="item.id"
          root-class="deco-stagger-item"
          :root-style="{ '--deco-delay': `${Math.min(index, 8) * 70}ms` }"
        >
          <div
            class="deco-card-lift group/card block w-full"
          >
            <div
              class="relative overflow-hidden bg-neutral-900"
              :class="mediaAspectClass"
            >
              <iframe
                v-if="item.embedSrc"
                :src="item.embedSrc"
                :title="item.title || settings.title || 'video'"
                :class="['h-full w-full border-0', { 'pointer-events-none': isPreview }]"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen
                loading="lazy"
                referrerpolicy="strict-origin-when-cross-origin"
              />
              <video
                v-else-if="item.videoUrl"
                :key="item.videoUrl"
                :src="item.videoUrl"
                :poster="item.poster || undefined"
                class="h-full w-full object-contain"
                controls
                playsinline
                preload="metadata"
              />
              <div
                v-else
                class="flex h-full w-full items-center justify-center px-4 text-center text-xs text-neutral-400"
              >
                {{ t('decoration.videoTutorial.itemEmpty') }}
              </div>
            </div>
            <div
              v-if="item.title"
              class="mt-3 text-base font-medium leading-snug text-[var(--section-foreground)]"
              v-html="item.title"
            />
          </div>
        </DecorationBlockHost>
      </div>

      <div
        v-else
        class="flex min-h-[200px] items-center justify-center rounded-xl border border-dashed border-neutral-300 text-sm text-neutral-400"
      >
        {{ t('decoration.videoTutorial.empty') }}
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { DecorationSection } from '~/decoration-engine/types/decoration'
import {
  resolveSectionColorScheme,
  resolveSectionPaddingClass,
} from '~/decoration-engine/utils/sectionAppearance'
import { resolveBlockSettings, resolveSectionSettings } from '~/decoration-engine/utils/resolveSettings'
import { resolveVideoEmbed } from '~/decoration-engine/utils/videoEmbed'
import { useDecorationReveal } from '~/decoration-engine/composables/useDecorationReveal'

const props = defineProps<{
  section: DecorationSection
  sectionId: string
  isPreview?: boolean
}>()

const { t } = useI18n()
const { rootRef, isRevealed } = useDecorationReveal()

const generatedKeyPattern = /^[a-f0-9]{8}\.[a-f0-9]{6}$/

function translateIfGeneratedKey(value: string) {
  return generatedKeyPattern.test(value) ? t(value) : value
}

const rawSettings = computed(() => resolveSectionSettings('video-tutorial', props.section.settings))

const settings = computed(() => {
  const raw = rawSettings.value
  return {
    title: translateIfGeneratedKey(String(raw.title || '')),
    subtitle: translateIfGeneratedKey(String(raw.subtitle || '')),
    columns: Number(raw.columns) || 2,
    aspectRatio: String(raw.aspect_ratio || '16:9'),
    contentAlignment: String(raw.content_alignment || 'left'),
    fullWidth: raw.full_width === true,
  }
})

const ASPECT_CLASS_MAP: Record<string, string> = {
  '16:9': 'aspect-video',
  '4:3': 'aspect-[4/3]',
  '1:1': 'aspect-square',
}

const GRID_COLUMNS_CLASS_MAP: Record<number, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
}

const items = computed(() =>
  (props.section.block_order || [])
    .map((blockId) => {
      const block = props.section.blocks?.[blockId]
      if (!block || block.disabled || block.type !== 'video-tutorial-item') return null
      const s = resolveBlockSettings(block.type, block.settings)
      const isEmbed = String(s.video_source || 'upload') === 'embed'
      const embed = isEmbed ? resolveVideoEmbed(String(s.embed_url || '')) : null
      return {
        id: blockId,
        videoUrl: isEmbed ? '' : String(s.video_url || ''),
        embedSrc: embed?.src || '',
        poster: String(s.poster_url || ''),
        title: translateIfGeneratedKey(String(s.title || '')),
      }
    })
    .filter(Boolean)
)

const mediaAspectClass = computed(() => ASPECT_CLASS_MAP[settings.value.aspectRatio] || 'aspect-video')

const effectiveColumns = computed(() => (items.value.length === 1 ? 1 : settings.value.columns))

const gridColumnsClass = computed(
  () => GRID_COLUMNS_CLASS_MAP[effectiveColumns.value] || 'md:grid-cols-2'
)

const headerClasses = computed(() =>
  settings.value.contentAlignment === 'center' ? 'items-center text-center' : 'text-left'
)

const sectionThemeClasses = computed(() => [
  'text-[var(--section-foreground)]',
  resolveSectionPaddingClass(rawSettings.value.padding_top, 'top'),
  resolveSectionPaddingClass(rawSettings.value.padding_bottom, 'bottom'),
])

const innerClasses = computed(() => [
  settings.value.fullWidth ? 'w-full px-5 md:px-8' : 'mx-auto max-w-[1200px] px-5 md:px-8',
])

const sectionStyle = computed(() => {
  const scheme = resolveSectionColorScheme(rawSettings.value.color_scheme)
  return {
    '--section-background': scheme.background,
    '--section-foreground': scheme.foreground,
    backgroundColor: 'var(--section-background)',
  }
})
</script>
