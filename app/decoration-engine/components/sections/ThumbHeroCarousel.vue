<template>
  <section
    ref="rootRef"
    class="group relative w-full overflow-hidden deco-reveal-soft"
    :class="[sectionThemeClasses, { 'is-inview': isRevealed }]"
    :style="sectionStyle"
    data-section-type="thumb-hero-carousel"
  >
    <template v-if="slides.length">
      <div :class="innerClasses">
        <div class="relative w-full overflow-hidden" :style="viewportStyle">
          <!-- 大图/叠层：交叉淡入（对齐官网 0.7s opacity） -->
          <div class="absolute inset-0">
            <div
              v-for="slide in slides"
              :key="`media-${slide.id}`"
              class="thumb-hero-media absolute inset-0"
              :class="isActiveSlide(slide.id) ? 'is-active' : ''"
              :aria-hidden="!isActiveSlide(slide.id)"
            >
              <picture v-if="slide.heroImage || slide.mobileImage" class="block h-full w-full">
                <source
                  v-if="slide.mobileImage"
                  media="(max-width: 767px)"
                  :srcset="slide.mobileImage"
                />
                <img
                  :src="slide.heroImage || slide.mobileImage"
                  :alt="slide.alt"
                  class="h-full w-full object-cover object-[68%_center] max-md:object-center"
                />
              </picture>
              <div
                v-else
                class="flex h-full w-full items-center justify-center bg-neutral-700 text-sm text-white/70"
              >
                {{ t('8cac7342.cc2e46') }}
              </div>
              <div
                v-if="slide.overlayColor"
                class="pointer-events-none absolute inset-0"
                :style="buildOverlayGradient(slide.overlayColor, slide.contentLayout)"
              />
            </div>
          </div>

          <div
            class="relative z-[1] flex h-full flex-col justify-between px-5 py-8 text-white md:px-12 md:py-12 lg:px-16 lg:py-14"
          >
            <!-- 文案区切换：淡入上移 -->
            <Transition name="thumb-hero-copy" mode="out-in">
              <div
                :key="activeSlide?.id || 'copy'"
                class="max-w-[520px] space-y-5 md:pt-4 lg:max-w-[560px]"
                :class="copyLayoutClass"
              >
                <div
                  class="flex flex-wrap items-end gap-x-3 gap-y-1"
                  :class="copyRowAlignClass"
                >
                  <h2
                    v-if="activeSlide?.title"
                    class="font-['Noto_Sans_SC'] text-[32px] font-normal uppercase leading-[1.02] tracking-[0.06em] md:text-[48px] lg:text-[56px]"
                    v-html="activeSlide.title"
                  />
                  <div
                    v-if="activeSlide?.tag"
                    class="pb-1.5 text-[13px] font-normal tracking-[0.04em] text-white/90 md:pb-2 md:text-[15px]"
                    v-html="activeSlide.tag"
                  />
                </div>

                <div
                  v-if="activeSlide?.quote"
                  class="max-w-[440px] text-[15px] leading-[1.7] text-white/90 md:text-[16px]"
                  :class="quoteAlignClass"
                  v-html="activeSlide.quote"
                />

                <div
                  class="flex flex-wrap items-center gap-3 pt-1"
                  :class="copyRowAlignClass"
                >
                  <component
                    :is="resolveCtaTag(activeSlide?.link)"
                    v-if="activeSlide?.buttonText"
                    :type="resolveCtaTag(activeSlide?.link) === 'button' ? 'button' : undefined"
                    :href="resolveCtaHref(activeSlide?.link)"
                    :target="resolveCtaTarget(activeSlide?.link)"
                    :rel="resolveCtaRel(activeSlide?.link)"
                    class="inline-flex h-11 items-center justify-center rounded-[4px] border border-white px-6 text-[13px] tracking-[0.06em] text-white transition hover:bg-white/10"
                    @click="handleCtaClick($event, activeSlide?.id)"
                  >
                    <span v-html="activeSlide.buttonText" />
                  </component>
                  <img
                    v-if="activeSlide?.logoImage"
                    :src="activeSlide.logoImage"
                    alt=""
                    class="h-11 w-11 rounded-[2px] object-contain"
                  />
                </div>
              </div>
            </Transition>

            <div
              class="mt-8 max-w-[640px] space-y-3 md:mt-0 md:max-w-[680px]"
              :class="railLayoutClass"
            >
              <div
                v-for="group in groupedRails"
                :key="group.id"
                class="flex items-center gap-3 md:gap-4"
                :class="railRowClass"
              >
                <div
                  v-if="group.label"
                  class="thumb-hero-group-label shrink-0 text-[11px] leading-none tracking-[0.12em] text-white/80 md:text-xs"
                  v-html="group.label"
                />
                <div class="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-0.5 md:gap-2.5">
                  <DecorationBlockHost
                    v-for="(slide, chipIndex) in group.slides"
                    :key="slide.id"
                    :section-id="sectionId"
                    :block-id="slide.id"
                    root-class="shrink-0"
                  >
                    <button
                      type="button"
                      class="thumb-hero-chip flex items-stretch overflow-hidden"
                      :class="{
                        'is-active': isActiveSlide(slide.id),
                        'is-inview': isRevealed,
                      }"
                      :style="{
                        '--chip-delay': `${Math.min(chipIndex, 8) * 55}ms`,
                        ...(isActiveSlide(slide.id) && settings.activeColor
                          ? { backgroundColor: settings.activeColor }
                          : {}),
                      }"
                      :aria-pressed="isActiveSlide(slide.id)"
                      @click.stop="selectSlide(slide.id)"
                    >
                      <img
                        :src="slide.thumbImage"
                        :alt="slide.alt"
                        class="thumb-hero-chip-face shrink-0 object-cover"
                      />
                      <div
                        class="thumb-hero-chip-meta flex min-w-0 flex-col justify-center text-left text-white"
                      >
                        <div
                          class="truncate text-[13px] font-medium leading-snug tracking-wide"
                          v-html="slide.title || slide.activeCaption"
                        />
                        <div
                          v-if="slide.activeCaption"
                          class="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/92"
                          v-html="slide.activeCaption"
                        />
                      </div>
                    </button>
                  </DecorationBlockHost>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div
      v-else
      :class="[
        'flex min-h-[280px] items-center justify-center bg-neutral-100 text-sm text-neutral-400',
        innerClasses,
      ]"
    >
      {{ t('8cac7342.cc2e46') }}
    </div>
  </section>
</template>

<script setup lang="ts">
import type { DecorationSection } from '~/decoration-engine/types/decoration'
import { useDecorationEditOptional } from '~/decoration-engine/composables/useDecorationEditContext'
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

interface ThumbHeroSettings {
  height: 'small' | 'medium' | 'large'
  autoplay: boolean
  interval: number
  activeColor: string
  fullWidth: boolean
  groups: Array<{ id: string; label: string }>
}

type ThumbHeroContentLayout = 'left' | 'center' | 'right'

interface ThumbHeroSlide {
  id: string
  groupId: string
  heroImage: string
  mobileImage: string
  thumbImage: string
  contentLayout: ThumbHeroContentLayout
  title: string
  tag: string
  quote: string
  buttonText: string
  logoImage: string
  activeCaption: string
  overlayColor: string
  link: Record<string, unknown>
  alt: string
}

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
const { rootRef, isRevealed } = useDecorationReveal({ threshold: 0.08 })
const editCtx = useDecorationEditOptional()

const currentIndex = ref(0)
const autoplayTimer = ref<ReturnType<typeof setInterval> | null>(null)

function translateIfGeneratedKey(value: string) {
  return generatedKeyPattern.test(value) ? t(value) : value
}

const settings = computed<ThumbHeroSettings>(() => {
  const raw = resolveSectionSettings('thumb-hero-carousel', props.section.settings)
  const intervalSeconds = Number(raw.interval ?? 5)
  const groups = Array.isArray(raw.groups)
    ? raw.groups
        .filter((group): group is Record<string, unknown> => Boolean(group && typeof group === 'object'))
        .map((group, index) => ({
          id: String(group.id || `group-${index + 1}`),
          label: translateIfGeneratedKey(String(group.label || '')),
        }))
    : []

  return {
    height: (['small', 'medium', 'large'].includes(String(raw.height))
      ? String(raw.height)
      : 'large') as ThumbHeroSettings['height'],
    autoplay: raw.enable_auto_play !== false,
    interval: Number.isFinite(intervalSeconds) ? Math.max(1000, intervalSeconds * 1000) : 5000,
    activeColor: raw.active_color == null ? '' : String(raw.active_color),
    fullWidth: raw.full_width !== false,
    groups,
  }
})

const heightMap: Record<ThumbHeroSettings['height'], string> = {
  small: 'clamp(400px, 46vw, 560px)',
  medium: 'clamp(480px, 54vw, 660px)',
  large: 'clamp(560px, 62vw, 760px)',
}

const slides = computed<ThumbHeroSlide[]>(() =>
  (props.section.block_order || [])
    .map((blockId) => {
      const block = props.section.blocks?.[blockId]
      if (!block || block.disabled || block.type !== 'thumb-hero-slide') return null
      const slideSettings = resolveBlockSettings(block.type, block.settings)
      const pcImage = String(slideSettings.pc_image || '')
      const mobileImage = String(slideSettings.mobile_image || '')
      const thumbImage = String(slideSettings.thumb_image || pcImage || mobileImage)
      const layoutRaw = String(slideSettings.content_layout || 'left')
      const contentLayout = (['left', 'center', 'right'].includes(layoutRaw)
        ? layoutRaw
        : 'left') as ThumbHeroContentLayout
      return {
        id: blockId,
        groupId: String(slideSettings.group_id || ''),
        heroImage: pcImage || mobileImage,
        mobileImage,
        thumbImage,
        contentLayout,
        title: translateIfGeneratedKey(String(slideSettings.title || '')),
        tag: translateIfGeneratedKey(String(slideSettings.tag || '')),
        quote: translateIfGeneratedKey(String(slideSettings.quote || '')),
        buttonText: translateIfGeneratedKey(String(slideSettings.button_text || '')),
        logoImage: String(slideSettings.logo_image || ''),
        activeCaption: translateIfGeneratedKey(String(slideSettings.active_caption || '')),
        overlayColor: slideSettings.overlay_color == null ? '' : String(slideSettings.overlay_color),
        link: normalizeDecorationLink(slideSettings.link as DecorationLinkValue),
        alt: translateIfGeneratedKey(String(slideSettings.title || props.section.title || ''))
          .replace(/<[^>]+>/g, ' ')
          .trim(),
      }
    })
    .filter((slide): slide is ThumbHeroSlide => Boolean(slide))
)

const activeSlide = computed(() => slides.value[currentIndex.value] || slides.value[0] || null)
const isActiveSlide = (slideId: string) => activeSlide.value?.id === slideId

const activeLayout = computed<ThumbHeroContentLayout>(
  () => activeSlide.value?.contentLayout || 'left'
)

const copyLayoutClass = computed(() => {
  if (activeLayout.value === 'center') return 'self-center text-center'
  if (activeLayout.value === 'right') return 'self-end text-right ml-auto'
  return 'self-start text-left'
})

const copyRowAlignClass = computed(() => {
  if (activeLayout.value === 'center') return 'justify-center'
  if (activeLayout.value === 'right') return 'justify-end'
  return 'justify-start'
})

const quoteAlignClass = computed(() => {
  if (activeLayout.value === 'center') return 'mx-auto'
  if (activeLayout.value === 'right') return 'ml-auto'
  return ''
})

const railLayoutClass = computed(() => {
  if (activeLayout.value === 'center') return 'self-center mx-auto'
  if (activeLayout.value === 'right') return 'self-end ml-auto'
  return 'self-start'
})

const railRowClass = computed(() => {
  if (activeLayout.value === 'center') return 'justify-center'
  if (activeLayout.value === 'right') return 'justify-end flex-row-reverse'
  return ''
})

const groupedRails = computed(() => {
  const knownIds = new Set(settings.value.groups.map((group) => group.id))
  const rails = settings.value.groups.map((group) => ({
    id: group.id,
    label: group.label,
    slides: slides.value.filter((slide) => slide.groupId === group.id),
  }))
  const ungrouped = slides.value.filter((slide) => !slide.groupId || !knownIds.has(slide.groupId))
  if (ungrouped.length) {
    // 未设置分组：缩略图照常展示，但不显示「未分组」文案
    rails.push({
      id: '__ungrouped__',
      label: '',
      slides: ungrouped,
    })
  }
  return rails.filter((rail) => rail.slides.length > 0)
})

const sectionThemeClasses = computed(() => [
  'text-[var(--section-foreground)]',
  resolveSectionPaddingClass(
    resolveSectionSettings('thumb-hero-carousel', props.section.settings).padding_top,
    'top'
  ),
  resolveSectionPaddingClass(
    resolveSectionSettings('thumb-hero-carousel', props.section.settings).padding_bottom,
    'bottom'
  ),
])

const innerClasses = computed(() => [settings.value.fullWidth ? 'w-full' : 'mx-auto max-w-[1440px]'])

const sectionStyle = computed(() => {
  const scheme = resolveSectionColorScheme(
    resolveSectionSettings('thumb-hero-carousel', props.section.settings).color_scheme
  )
  return {
    '--section-background': scheme.background,
    '--section-foreground': scheme.foreground,
  }
})

const viewportStyle = computed(() => ({
  height: heightMap[settings.value.height],
  backgroundColor: activeSlide.value?.overlayColor || 'transparent',
}))

function buildOverlayGradient(overlayColor?: string, layout: ThumbHeroContentLayout = 'left') {
  const color = String(overlayColor || '').trim()
  if (!color) return { background: 'transparent' }
  if (layout === 'right') {
    return {
      background: `linear-gradient(270deg, ${color} 0%, ${color} 28%, ${color}cc 42%, ${color}66 58%, transparent 76%)`,
    }
  }
  if (layout === 'center') {
    return {
      background: `linear-gradient(90deg, transparent 0%, ${color}99 22%, ${color} 50%, ${color}99 78%, transparent 100%)`,
    }
  }
  return {
    background: `linear-gradient(90deg, ${color} 0%, ${color} 28%, ${color}cc 42%, ${color}66 58%, transparent 76%)`,
  }
}

const selectSlide = (blockId: string) => {
  const idx = slides.value.findIndex((slide) => slide.id === blockId)
  if (idx < 0) return
  currentIndex.value = idx
  if (props.isPreview) {
    focusBlock(props.sectionId, blockId)
  }
  restartAutoplay()
}

const resolveCtaTag = (link?: Record<string, unknown>) =>
  linkResolver.resolveHref(link as DecorationLinkValue, { preview: props.isPreview }) &&
  !props.isPreview
    ? 'a'
    : 'button'

const resolveCtaHref = (link?: Record<string, unknown>) =>
  linkResolver.resolveHref(link as DecorationLinkValue, { preview: props.isPreview })

const resolveCtaTarget = (link?: Record<string, unknown>) =>
  linkResolver.isExternalHref(link as DecorationLinkValue, { preview: props.isPreview })
    ? '_blank'
    : undefined

const resolveCtaRel = (link?: Record<string, unknown>) =>
  linkResolver.isExternalHref(link as DecorationLinkValue, { preview: props.isPreview })
    ? 'noopener noreferrer'
    : undefined

const handleCtaClick = (event: MouseEvent, blockId?: string) => {
  if (!props.isPreview || !blockId) return
  event.preventDefault()
  event.stopPropagation()
  focusBlock(props.sectionId, blockId)
}

const stopAutoplay = () => {
  if (autoplayTimer.value) {
    clearInterval(autoplayTimer.value)
    autoplayTimer.value = null
  }
}

const startAutoplay = () => {
  if (!import.meta.client) {
    return
  }

  stopAutoplay()
  if (!settings.value.autoplay || slides.value.length <= 1) {
    return
  }

  autoplayTimer.value = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % slides.value.length
  }, settings.value.interval)
}

const restartAutoplay = () => {
  startAutoplay()
}

watch(
  () => (editCtx && props.isPreview ? unref(editCtx.highlightedBlock) : undefined),
  (hb) => {
    if (!props.isPreview || !hb || hb.sectionId !== props.sectionId || !hb.blockId) return
    const idx = slides.value.findIndex((slide) => slide.id === hb.blockId)
    if (idx >= 0) currentIndex.value = idx
  },
  { immediate: true }
)

watch(
  () => slides.value.length,
  (length) => {
    if (!length) {
      currentIndex.value = 0
      stopAutoplay()
      return
    }
    if (currentIndex.value >= length) currentIndex.value = 0
  },
  { immediate: true }
)

watch(
  () => [settings.value.autoplay, settings.value.interval, slides.value.length],
  () => startAutoplay(),
  { immediate: true }
)

onBeforeUnmount(() => {
  stopAutoplay()
})
</script>

<style scoped>
.thumb-hero-media {
  opacity: 0;
  transition: opacity 0.7s ease;
  pointer-events: none;
  z-index: 0;
}
.thumb-hero-media.is-active {
  opacity: 1;
  z-index: 1;
}

.thumb-hero-copy-enter-active,
.thumb-hero-copy-leave-active {
  transition: opacity 0.35s ease, transform 0.35s ease;
}
.thumb-hero-copy-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.thumb-hero-copy-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.thumb-hero-chip {
  height: 76px;
  width: 76px;
  border-radius: 4px;
  opacity: 0;
  filter: grayscale(1);
  background: transparent;
  transform: translateY(12px) scale(0.94);
  transition:
    width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    min-width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    max-width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.3s ease,
    filter 0.36s ease,
    box-shadow 0.36s ease,
    opacity 0.4s ease,
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.thumb-hero-chip.is-inview {
  opacity: 0.75;
  transform: translateY(0) scale(1);
  transition-delay: 0ms, 0ms, 0ms, 0ms, 0ms, 0ms, var(--chip-delay, 0ms), var(--chip-delay, 0ms);
}
.thumb-hero-chip.is-inview:hover:not(.is-active) {
  opacity: 1;
  filter: grayscale(0);
  transform: translateY(-2px) scale(1.02);
  transition-delay: 0ms;
}
.thumb-hero-chip.is-active {
  width: auto;
  min-width: 236px;
  max-width: 300px;
  opacity: 1;
  filter: none;
  transform: translateY(0) scale(1);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
  transition-delay: 0ms;
}
.thumb-hero-chip-face {
  width: 76px;
  height: 76px;
  transform: scale(1);
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.thumb-hero-chip.is-active .thumb-hero-chip-face {
  animation: thumb-hero-chip-pop 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}
.thumb-hero-chip-meta {
  width: 0;
  padding: 0;
  opacity: 0;
  overflow: hidden;
  transform: translateX(-10px);
  transition:
    width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    padding 0.36s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.28s ease 0.08s,
    transform 0.36s cubic-bezier(0.22, 1, 0.36, 1) 0.06s;
}
.thumb-hero-chip.is-active .thumb-hero-chip-meta {
  width: auto;
  flex: 1 1 auto;
  padding: 8px 14px;
  opacity: 1;
  transform: translateX(0);
}

@keyframes thumb-hero-chip-pop {
  0% {
    transform: scale(1);
  }
  45% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1.06);
  }
}

.thumb-hero-group-label {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  letter-spacing: 0.14em;
  min-height: 76px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.thumb-hero-group-label :deep(p),
.thumb-hero-group-label :deep(div) {
  margin: 0;
}

@media (prefers-reduced-motion: reduce) {
  .thumb-hero-media,
  .thumb-hero-chip,
  .thumb-hero-chip-face,
  .thumb-hero-chip-meta,
  .thumb-hero-copy-enter-active,
  .thumb-hero-copy-leave-active {
    transition: none !important;
    animation: none !important;
    transition-delay: 0ms !important;
  }

  .thumb-hero-chip,
  .thumb-hero-chip.is-inview {
    opacity: 0.75;
    transform: none;
  }

  .thumb-hero-chip.is-active {
    opacity: 1;
  }
}
</style>
