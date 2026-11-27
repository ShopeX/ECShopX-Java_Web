<template>
  <section
    ref="rootRef"
    class="w-full deco-reveal"
    :class="[sectionThemeClasses, { 'is-inview': isRevealed }]"
    :style="sectionStyle"
    data-section-type="product-lineup"
  >
    <div :class="innerClasses">
      <div v-if="settings.title" class="mb-8 md:mb-10">
        <h2
          class="font-['Noto_Sans_SC'] text-[28px] font-normal leading-tight text-[var(--section-foreground)] md:text-[40px]"
          v-html="settings.title"
        />
      </div>

      <div v-if="items.length" class="product-lineup">
        <div
          ref="trackRef"
          class="product-lineup__track deco-stagger"
          @scroll="handleScroll"
        >
          <DecorationBlockHost
            v-for="(item, index) in items"
            :key="item.id"
            :section-id="sectionId"
            :block-id="item.id"
            root-class="product-lineup__card-host deco-stagger-item"
            :root-style="{ '--deco-delay': `${Math.min(index, 6) * 80}ms` }"
          >
            <a
              class="product-lineup__card group/card"
              :href="isDecorationPreview ? undefined : item.href"
              @click="handleItemClick($event, item.id)"
            >
              <div class="product-lineup__media">
                <img
                  v-if="item.image"
                  :src="item.image"
                  :alt="item.alt"
                  class="product-lineup__image"
                  loading="lazy"
                />
                <div
                  v-else
                  class="flex h-full w-full items-center justify-center bg-neutral-200 text-sm text-neutral-400"
                >
                  {{ t('8cac7342.cc2e46') }}
                </div>
                <div class="product-lineup__gradient" />
                <div class="product-lineup__caption">
                  <div
                    v-if="item.title"
                    class="product-lineup__title"
                    v-html="item.title"
                  />
                  <div v-if="item.icon" class="product-lineup__icon">
                    <img :src="item.icon" alt="" />
                  </div>
                </div>
              </div>
            </a>
          </DecorationBlockHost>
        </div>

        <div class="product-lineup__controls" :class="{ 'is-inview': isRevealed }">
          <div class="product-lineup__progress" aria-hidden="true">
            <span class="product-lineup__progress-bar" :style="progressStyle" />
          </div>
          <div class="product-lineup__arrows">
            <button
              type="button"
              class="product-lineup__arrow"
              :disabled="!canScrollPrev"
              :aria-label="'prev'"
              @click="scrollByPage(-1)"
            >
              <ChevronLeft :size="18" :stroke-width="1.8" />
            </button>
            <button
              type="button"
              class="product-lineup__arrow"
              :disabled="!canScrollNext"
              :aria-label="'next'"
              @click="scrollByPage(1)"
            >
              <ChevronRight :size="18" :stroke-width="1.8" />
            </button>
          </div>
        </div>
      </div>

      <div
        v-else
        class="flex min-h-[220px] items-center justify-center rounded-xl border border-dashed border-neutral-300 text-sm text-neutral-400"
      >
        {{ t('e2af2108.78c59a') }}
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import type { DecorationSection } from '~/decoration-engine/types/decoration'
import { useDecorationPreview } from '~/decoration-engine/composables/useDecorationPreview'
import { useDecorationReveal } from '~/decoration-engine/composables/useDecorationReveal'
import {
  resolveSectionColorScheme,
  resolveSectionPaddingClass,
} from '~/decoration-engine/utils/sectionAppearance'
import { resolveBlockSettings, resolveSectionSettings } from '~/decoration-engine/utils/resolveSettings'

interface ProductSnapshot {
  item_id?: string | number
  item_name?: string
  pics?: string[] | string
}

const props = defineProps<{
  section: DecorationSection
  sectionId: string
  isPreview?: boolean
}>()

const { t } = useI18n()
const localePath = useLocalePath()
const generatedKeyPattern = /^[a-f0-9]{8}\.[a-f0-9]{6}$/
const { focusBlock } = useDecorationPreview()
const { rootRef, isRevealed } = useDecorationReveal()
const trackRef = ref<HTMLElement | null>(null)
const scrollProgress = ref(0)
const canScrollPrev = ref(false)
const canScrollNext = ref(false)

function translateIfGeneratedKey(value: string) {
  return generatedKeyPattern.test(value) ? t(value) : value
}

function stripHtml(value: string) {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function firstPic(pics: ProductSnapshot['pics']) {
  if (Array.isArray(pics)) return pics.find((pic) => typeof pic === 'string' && pic) || ''
  return typeof pics === 'string' ? pics : ''
}

const isDecorationPreview = computed(() => Boolean(props.isPreview))

const settings = computed(() => {
  const raw = resolveSectionSettings('product-lineup', props.section.settings)
  return {
    title: translateIfGeneratedKey(String(raw.title || '')),
    fullWidth: raw.full_width === true,
  }
})

const items = computed(() =>
  (props.section.block_order || [])
    .map((blockId) => {
      const block = props.section.blocks?.[blockId]
      if (!block || block.disabled || block.type !== 'product-lineup-item') return null
      const s = resolveBlockSettings(block.type, block.settings)
      const snapshot = (s.product_snapshot || null) as ProductSnapshot | null
      const productId = String(s.product_id || snapshot?.item_id || '')
      const productName = translateIfGeneratedKey(String(snapshot?.item_name || ''))
      const titleRaw = translateIfGeneratedKey(String(s.title || ''))
      const title = titleRaw || productName
      const image = String(s.image || '')
      const icon = String(s.icon || firstPic(snapshot?.pics) || '')

      return {
        id: blockId,
        productId,
        image,
        icon,
        title,
        alt: stripHtml(title) || productName || 'product',
        href: productId ? localePath(`/products/${productId}` as any) : undefined,
      }
    })
    .filter(Boolean) as Array<{
    id: string
    productId: string
    image: string
    icon: string
    title: string
    alt: string
    href?: string
  }>
)

const sectionThemeClasses = computed(() => [
  'text-[var(--section-foreground)]',
  resolveSectionPaddingClass(
    resolveSectionSettings('product-lineup', props.section.settings).padding_top,
    'top'
  ),
  resolveSectionPaddingClass(
    resolveSectionSettings('product-lineup', props.section.settings).padding_bottom,
    'bottom'
  ),
])

const innerClasses = computed(() => [
  settings.value.fullWidth ? 'w-full px-5 md:px-8' : 'mx-auto max-w-[1200px] px-5 md:px-8',
])

const sectionStyle = computed(() => {
  const scheme = resolveSectionColorScheme(
    resolveSectionSettings('product-lineup', props.section.settings).color_scheme
  )
  return {
    '--section-background': scheme.background,
    '--section-foreground': scheme.foreground,
    backgroundColor: 'var(--section-background)',
  }
})

const progressStyle = computed(() => ({
  width: `${Math.max(12, Math.min(100, scrollProgress.value * 100))}%`,
}))

function updateScrollState() {
  const el = trackRef.value
  if (!el) {
    scrollProgress.value = 0
    canScrollPrev.value = false
    canScrollNext.value = false
    return
  }
  const max = Math.max(1, el.scrollWidth - el.clientWidth)
  const left = el.scrollLeft
  scrollProgress.value = left / max
  canScrollPrev.value = left > 4
  canScrollNext.value = left < max - 4
}

function handleScroll() {
  updateScrollState()
}

function scrollByPage(direction: 1 | -1) {
  const el = trackRef.value
  if (!el) return
  const amount = Math.max(240, Math.floor(el.clientWidth * 0.85))
  el.scrollBy({ left: amount * direction, behavior: 'smooth' })
}

function handleItemClick(event: MouseEvent, blockId: string) {
  if (!isDecorationPreview.value) return
  event.preventDefault()
  event.stopPropagation()
  focusBlock(props.sectionId, blockId)
}

let resizeObserver: ResizeObserver | null = null

function bindTrackObserver() {
  if (!import.meta.client || typeof ResizeObserver === 'undefined') return
  resizeObserver?.disconnect()
  resizeObserver = null
  const el = trackRef.value
  if (!el) return
  resizeObserver = new ResizeObserver(updateScrollState)
  resizeObserver.observe(el)
  updateScrollState()
}

onMounted(() => {
  bindTrackObserver()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})

watch(
  () => items.value.length,
  async () => {
    await nextTick()
    bindTrackObserver()
  }
)
</script>

<style scoped>
.product-lineup__track {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding-bottom: 4px;
}

.product-lineup__track::-webkit-scrollbar {
  display: none;
}

.product-lineup__card-host {
  flex: 0 0 calc((100% - 32px) / 3);
  min-width: 220px;
  max-width: 360px;
  scroll-snap-align: start;
}

@media (max-width: 767px) {
  .product-lineup__card-host {
    flex-basis: 78%;
    max-width: none;
  }
}

.product-lineup__card {
  display: block;
  color: inherit;
  text-decoration: none;
}

.product-lineup__media {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 16px;
  background: #ececec;
  transition:
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.45s ease;
}

.product-lineup__image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.product-lineup__gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 48%, rgba(0, 0, 0, 0.55) 100%);
  pointer-events: none;
  transition: opacity 0.35s ease;
}

.product-lineup__caption {
  position: absolute;
  inset-inline: 16px;
  bottom: 16px;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  transform: translateY(6px);
  opacity: 0.92;
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.35s ease;
}

.product-lineup__title {
  max-width: calc(100% - 64px);
  color: #fff;
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 18px;
  font-weight: 500;
  line-height: 1.25;
  letter-spacing: 0.01em;
}

.product-lineup__title :deep(p),
.product-lineup__title :deep(div) {
  margin: 0;
}

.product-lineup__icon {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s ease;
}

.product-lineup__icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-lineup__card:hover .product-lineup__media {
  transform: translateY(-6px);
  box-shadow: 0 22px 48px rgba(0, 0, 0, 0.16);
}

.product-lineup__card:hover .product-lineup__image {
  transform: scale(1.06);
}

.product-lineup__card:hover .product-lineup__gradient {
  opacity: 0.92;
}

.product-lineup__card:hover .product-lineup__caption {
  transform: translateY(0);
  opacity: 1;
}

.product-lineup__card:hover .product-lineup__icon {
  transform: scale(1.06);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
}

.product-lineup__controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 18px;
  opacity: 0;
  transform: translateY(8px);
  transition:
    opacity 0.5s ease 0.2s,
    transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.2s;
}

.product-lineup__controls.is-inview {
  opacity: 1;
  transform: translateY(0);
}

.product-lineup__progress {
  position: relative;
  width: 88px;
  height: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--section-foreground) 16%, transparent);
}

.product-lineup__progress-bar {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--section-foreground);
  transition: width 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.product-lineup__arrows {
  display: flex;
  align-items: center;
  gap: 8px;
}

.product-lineup__arrow {
  display: inline-flex;
  height: 36px;
  width: 36px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: color-mix(in srgb, var(--section-foreground) 55%, transparent);
  transition:
    color 0.22s ease,
    background-color 0.22s ease,
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.product-lineup__arrow:hover:not(:disabled) {
  color: var(--section-foreground);
  background: color-mix(in srgb, var(--section-foreground) 6%, transparent);
  transform: scale(1.06);
}

.product-lineup__arrow:active:not(:disabled) {
  transform: scale(0.94);
}

.product-lineup__arrow:disabled {
  opacity: 0.35;
  cursor: default;
}

@media (prefers-reduced-motion: reduce) {
  .product-lineup__media,
  .product-lineup__image,
  .product-lineup__caption,
  .product-lineup__icon,
  .product-lineup__controls,
  .product-lineup__arrow,
  .product-lineup__progress-bar {
    transition: none !important;
    transform: none !important;
    opacity: 1 !important;
  }

  .product-lineup__track {
    scroll-behavior: auto;
  }
}
</style>
