<template>
  <section
    ref="rootRef"
    class="w-full deco-reveal"
    :class="[sectionThemeClasses, { 'is-inview': isRevealed }]"
    :style="sectionStyle"
    data-section-type="gallery"
  >
    <div :class="innerClasses">
      <div
        v-if="settings.title || settings.subtitle"
        class="mb-8 space-y-2 md:mb-12"
        :class="headerClasses"
      >
        <h2
          v-if="settings.title"
          class="font-['Noto_Sans_SC'] text-[28px] font-normal leading-tight text-[var(--section-foreground)] md:text-[40px]"
          v-html="settings.title"
        />
        <div
          v-if="settings.subtitle"
          class="max-w-[720px] text-sm text-[var(--section-foreground)]/65 md:text-base"
          :class="subtitleClasses"
          v-html="settings.subtitle"
        />
      </div>

      <div v-if="items.length" class="space-y-16 md:space-y-20">
        <DecorationBlockHost
          v-for="item in items"
          :key="item.id"
          :section-id="sectionId"
          :block-id="item.id"
          root-class="w-full"
        >
          <div class="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-16">
            <div
              class="relative aspect-[3/2] w-full overflow-hidden rounded-lg bg-neutral-100"
              :class="item.mediaSide === 'right' ? 'md:order-2' : 'md:order-1'"
            >
              <template v-if="item.mediaType === 'video' && item.videoUrl">
                <video
                  :ref="(el) => setVideoRef(item.id, el)"
                  :src="item.videoUrl"
                  :poster="item.poster || undefined"
                  class="h-full w-full object-cover"
                  preload="metadata"
                  playsinline
                  :controls="isPlaying(item.id)"
                />
                <button
                  v-if="!isPlaying(item.id)"
                  type="button"
                  class="gallery-play absolute inset-0 flex items-center justify-center bg-black/10 transition-colors hover:bg-black/20"
                  :aria-label="t('decoration.brandStory.play')"
                  @click="handlePlay(item.id)"
                >
                  <span
                    class="flex h-14 w-14 items-center justify-center rounded-full bg-white/85 text-neutral-900 shadow-lg"
                  >
                    <svg class="ml-1 h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                </button>
              </template>

              <img
                v-else-if="item.mediaType === 'image' && item.image"
                :src="item.image"
                :alt="item.alt"
                class="h-full w-full object-cover"
              />

              <div
                v-else
                class="flex h-full w-full items-center justify-center px-4 text-center text-xs text-neutral-400"
              >
                {{ t('decoration.brandStory.itemEmpty') }}
              </div>
            </div>

            <div
              class="pt-6 md:pt-8"
              :class="[
                item.mediaSide === 'right' ? 'md:order-1' : 'md:order-2',
                alignmentClass(item.contentAlignment),
                'border-t border-[var(--section-foreground)]/15',
              ]"
            >
              <div
                v-if="item.tag"
                class="text-sm text-[var(--section-foreground)]/55"
                v-html="item.tag"
              />
              <div
                v-if="item.title"
                class="mt-3 text-2xl font-bold leading-[1.4] text-[var(--section-foreground)] md:text-[30px]"
                v-html="item.title"
              />
              <div
                v-if="item.description"
                class="gallery-copy mt-5 text-[15px] leading-[1.7] text-[var(--section-foreground)]/70 md:text-base"
                v-html="item.description"
              />
            </div>
          </div>
        </DecorationBlockHost>
      </div>

      <div
        v-else
        class="flex min-h-[200px] items-center justify-center rounded-xl border border-dashed border-[var(--section-foreground)]/20 text-sm text-[var(--section-foreground)]/45"
      >
        {{ t('decoration.brandStory.empty') }}
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { DecorationSection } from '~/decoration-engine/types/decoration'
import DecorationBlockHost from '~/decoration-engine/components/DecorationBlockHost.vue'
import { useDecorationReveal } from '~/decoration-engine/composables/useDecorationReveal'
import {
  resolveSectionColorScheme,
  resolveSectionPaddingClass,
} from '~/decoration-engine/utils/sectionAppearance'
import { resolveBlockSettings, resolveSectionSettings } from '~/decoration-engine/utils/resolveSettings'

interface GalleryItem {
  id: string
  mediaType: 'image' | 'video'
  mediaSide: 'left' | 'right'
  contentAlignment: 'left' | 'center' | 'right'
  image: string
  videoUrl: string
  poster: string
  tag: string
  title: string
  description: string
  alt: string
}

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

function toPlainText(value: string) {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const rawSettings = computed(() => resolveSectionSettings('gallery', props.section.settings))

const settings = computed(() => {
  const raw = rawSettings.value
  return {
    title: translateIfGeneratedKey(String(raw.title || '')),
    subtitle: translateIfGeneratedKey(String(raw.subtitle || '')),
    headerAlignment: String(raw.header_alignment || 'left'),
    fullWidth: raw.full_width === true,
  }
})

const items = computed<GalleryItem[]>(() =>
  (props.section.block_order || [])
    .map((blockId) => {
      const block = props.section.blocks?.[blockId]
      if (!block || block.disabled || block.type !== 'gallery-item') return null
      const s = resolveBlockSettings(block.type, block.settings)
      const title = translateIfGeneratedKey(String(s.title || ''))
      return {
        id: blockId,
        mediaType: String(s.media_type) === 'video' ? 'video' : 'image',
        mediaSide: String(s.media_side) === 'right' ? 'right' : 'left',
        contentAlignment:
          String(s.content_alignment) === 'center'
            ? 'center'
            : String(s.content_alignment) === 'right'
              ? 'right'
              : 'left',
        image: String(s.image || ''),
        videoUrl: String(s.video_url || ''),
        poster: String(s.poster_url || ''),
        tag: translateIfGeneratedKey(String(s.tag || '')),
        title,
        description: translateIfGeneratedKey(String(s.description || '')),
        alt: toPlainText(title),
      } satisfies GalleryItem
    })
    .filter((item): item is GalleryItem => item !== null)
)

const playing = ref<string[]>([])
const videoRefs = new Map<string, HTMLVideoElement | null>()

function setVideoRef(id: string, el: unknown) {
  videoRefs.set(id, (el as HTMLVideoElement | null) ?? null)
}

function isPlaying(id: string) {
  return playing.value.includes(id)
}

async function handlePlay(id: string) {
  if (props.isPreview) return
  if (!isPlaying(id)) {
    playing.value = [...playing.value, id]
  }
  await nextTick()
  videoRefs.get(id)?.play?.().catch(() => {})
}

function alignmentClass(alignment: string) {
  if (alignment === 'center') return 'text-center'
  if (alignment === 'right') return 'text-right'
  return 'text-left'
}

const headerClasses = computed(() => {
  const alignment = settings.value.headerAlignment
  if (alignment === 'center') return 'text-center'
  if (alignment === 'right') return 'text-right'
  return 'text-left'
})

const subtitleClasses = computed(() => {
  const alignment = settings.value.headerAlignment
  if (alignment === 'center') return 'mx-auto'
  if (alignment === 'right') return 'ml-auto'
  return ''
})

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

<style scoped>
.gallery-copy :deep(p) {
  margin: 0;
}

.gallery-copy :deep(p + p) {
  margin-top: 0.75rem;
}

.gallery-copy :deep(a) {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
