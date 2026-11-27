<template>
  <section
    ref="rootRef"
    class="w-full deco-reveal"
    :class="[sectionThemeClasses, { 'is-inview': isRevealed }]"
    :style="sectionStyle"
    data-section-type="logo-marquee"
  >
    <div :class="innerClasses">
      <div class="mb-8 space-y-2 text-center md:mb-10">
        <h2
          v-if="settings.title"
          class="font-['Noto_Sans_SC'] text-[28px] font-normal leading-tight text-[var(--section-foreground)] md:text-[40px]"
          v-html="settings.title"
        />
        <div
          v-if="settings.subtitle"
          class="mx-auto max-w-[640px] text-sm text-[var(--section-foreground)]/65 md:text-base"
          v-html="settings.subtitle"
        />
      </div>

      <div
        v-if="items.length && settings.autoplay"
        class="logo-marquee-viewport relative space-y-6 overflow-hidden py-4"
      >
        <div
          v-for="(rowItems, rowIndex) in marqueeRows"
          :key="`row-${rowIndex}`"
          class="flex items-center gap-10 md:gap-14 logo-marquee-track"
          :class="rowTrackClass(rowIndex)"
          :style="trackStyle"
        >
          <DecorationBlockHost
            v-for="item in rowItems"
            :key="item.renderKey"
            :section-id="sectionId"
            :block-id="item.id"
            root-class="shrink-0"
          >
            <component
              :is="resolveItemTag(item.link)"
              :href="resolveItemHref(item.link)"
              :target="resolveItemTarget(item.link)"
              :rel="resolveItemRel(item.link)"
              class="deco-logo-item flex items-center justify-center"
              :style="itemStyle"
              @click="handleItemClick($event, item.id)"
            >
              <img
                v-if="item.image"
                :src="item.image"
                alt=""
                class="h-full w-auto max-w-none object-contain"
              />
              <div v-else class="text-xs text-neutral-400">{{ t('8cac7342.cc2e46') }}</div>
            </component>
          </DecorationBlockHost>
        </div>
      </div>

      <div
        v-else-if="items.length"
        class="relative flex flex-wrap items-center justify-center gap-8 py-4 md:gap-10"
      >
        <DecorationBlockHost
          v-for="item in items"
          :key="item.id"
          :section-id="sectionId"
          :block-id="item.id"
          root-class="shrink-0"
        >
          <component
            :is="resolveItemTag(item.link)"
            :href="resolveItemHref(item.link)"
            :target="resolveItemTarget(item.link)"
            :rel="resolveItemRel(item.link)"
            class="deco-logo-item flex items-center justify-center"
            :style="itemStyle"
            @click="handleItemClick($event, item.id)"
          >
            <img
              v-if="item.image"
              :src="item.image"
              alt=""
              class="h-full w-auto max-w-full object-contain"
            />
            <div v-else class="text-xs text-neutral-400">{{ t('8cac7342.cc2e46') }}</div>
          </component>
        </DecorationBlockHost>
      </div>

      <div
        v-else
        class="flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-neutral-300 text-sm text-neutral-400"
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

const LEGACY_HEIGHT_MAP: Record<string, number> = {
  small: 48,
  medium: 80,
  large: 112,
  adapt: 80,
}

const SCROLL_ANIMATIONS = new Set(['left', 'right', 'alternate', 'double'])

function resolveImageHeightPx(value: unknown) {
  if (typeof value === 'string' && value in LEGACY_HEIGHT_MAP) {
    return LEGACY_HEIGHT_MAP[value]
  }
  const n = Number(value)
  if (!Number.isFinite(n)) return 80
  return Math.min(640, Math.max(24, Math.round(n)))
}

const settings = computed(() => {
  const raw = resolveSectionSettings('logo-marquee', props.section.settings)
  const speed = Number(raw.scroll_speed)
  const animation = String(raw.scroll_animation || 'left')
  return {
    title: translateIfGeneratedKey(String(raw.title || '')),
    subtitle: translateIfGeneratedKey(String(raw.subtitle || '')),
    imageHeightPx: resolveImageHeightPx(raw.image_height),
    autoplay: raw.enable_auto_play !== false,
    scrollAnimation: SCROLL_ANIMATIONS.has(animation) ? animation : 'left',
    scrollSpeed: Number.isFinite(speed) ? Math.min(60, Math.max(10, Math.round(speed))) : 28,
    fullWidth: raw.full_width === true,
  }
})

const itemStyle = computed(() => ({
  height: `${settings.value.imageHeightPx}px`,
}))

const trackStyle = computed(() => ({
  '--logo-marquee-duration': `${settings.value.scrollSpeed}s`,
}))

const items = computed(() =>
  (props.section.block_order || [])
    .map((blockId) => {
      const block = props.section.blocks?.[blockId]
      if (!block || block.disabled || block.type !== 'logo-item') return null
      const s = resolveBlockSettings(block.type, block.settings)
      return {
        id: blockId,
        image: String(s.image || ''),
        link: normalizeDecorationLink(s.link as DecorationLinkValue),
      }
    })
    .filter(Boolean) as Array<{ id: string; image: string; link: Record<string, unknown> }>
)

function duplicateForMarquee<T extends { id: string }>(list: T[]) {
  if (list.length < 2) {
    return list.map((item) => ({ ...item, renderKey: item.id }))
  }
  return [...list, ...list].map((item, index) => ({
    ...item,
    renderKey: `${item.id}-${index}`,
  }))
}

const marqueeRows = computed(() => {
  const base = items.value
  if (!base.length) return []

  if (settings.value.scrollAnimation === 'double') {
    const mid = Math.ceil(base.length / 2)
    const top = base.slice(0, mid)
    const bottom = base.slice(mid)
    return [
      duplicateForMarquee(top.length ? top : base),
      duplicateForMarquee(bottom.length ? bottom : base),
    ]
  }

  return [duplicateForMarquee(base)]
})

function rowTrackClass(rowIndex: number) {
  const anim = settings.value.scrollAnimation
  if (anim === 'alternate') return 'logo-marquee-track--alternate'
  if (anim === 'double') {
    return rowIndex === 1 ? 'logo-marquee-track--right' : 'logo-marquee-track--left'
  }
  return `logo-marquee-track--${anim}`
}

const sectionThemeClasses = computed(() => [
  resolveSectionPaddingClass(
    resolveSectionSettings('logo-marquee', props.section.settings).padding_top,
    'top'
  ),
  resolveSectionPaddingClass(
    resolveSectionSettings('logo-marquee', props.section.settings).padding_bottom,
    'bottom'
  ),
])

const innerClasses = computed(() => [
  settings.value.fullWidth ? 'w-full px-5 md:px-8' : 'mx-auto max-w-[1200px] px-5 md:px-8',
])

const sectionStyle = computed(() => {
  const scheme = resolveSectionColorScheme(
    resolveSectionSettings('logo-marquee', props.section.settings).color_scheme
  )
  return {
    '--section-background': scheme.background,
    '--section-foreground': scheme.foreground,
    backgroundColor: 'var(--section-background)',
  }
})

const resolveItemTag = (link?: Record<string, unknown>) =>
  linkResolver.resolveHref(link as DecorationLinkValue, { preview: props.isPreview }) && !props.isPreview
    ? 'a'
    : 'div'
const resolveItemHref = (link?: Record<string, unknown>) =>
  linkResolver.resolveHref(link as DecorationLinkValue, { preview: props.isPreview })
const resolveItemTarget = (link?: Record<string, unknown>) =>
  linkResolver.isExternalHref(link as DecorationLinkValue, { preview: props.isPreview }) ? '_blank' : undefined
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

<style scoped>
.logo-marquee-track {
  width: max-content;
}
.logo-marquee-track--left {
  animation: logo-marquee-scroll-left var(--logo-marquee-duration, 28s) linear infinite;
}
.logo-marquee-track--right {
  animation: logo-marquee-scroll-right var(--logo-marquee-duration, 28s) linear infinite;
}
.logo-marquee-track--alternate {
  animation: logo-marquee-scroll-left var(--logo-marquee-duration, 28s) linear infinite alternate;
}
.logo-marquee-viewport:hover .logo-marquee-track--left,
.logo-marquee-viewport:hover .logo-marquee-track--right,
.logo-marquee-viewport:hover .logo-marquee-track--alternate {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  .logo-marquee-track--left,
  .logo-marquee-track--right,
  .logo-marquee-track--alternate {
    animation: none;
  }
}
@keyframes logo-marquee-scroll-left {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@keyframes logo-marquee-scroll-right {
  from { transform: translateX(-50%); }
  to { transform: translateX(0); }
}
</style>
