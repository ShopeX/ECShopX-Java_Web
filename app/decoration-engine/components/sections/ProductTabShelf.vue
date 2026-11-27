<template>
  <section
    ref="rootRef"
    class="w-full deco-reveal"
    :class="[sectionOuterClasses, { 'is-inview': isRevealed }]"
    :style="sectionThemeStyle"
    data-section-type="product-tab-shelf"
  >
    <div :class="sectionInnerClasses">
      <div class="product-lineup-head" :class="headerLayoutClasses">
        <h2
          v-if="settings.title"
          class="product-lineup-title font-['Noto_Sans_SC']"
          :class="{ 'is-theme-colored': !hasRichTextStyle(settings.title) }"
          v-html="settings.title"
        />
        <div v-if="tabs.length" class="product-lineup-nav">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            class="product-lineup-tab"
            :class="activeTabId === tab.id ? 'is-active' : ''"
            @click="handleTabClick($event, tab.id)"
          >
            <span
              class="product-lineup-tab-label"
              :class="{ 'is-theme-colored': !hasRichTextStyle(tab.label) }"
              v-html="tab.label"
            />
          </button>
        </div>
      </div>

      <DecorationBlockHost
        v-if="activeTab"
        :section-id="sectionId"
        :block-id="activeTab.id"
        root-class="min-w-0"
      >
        <Transition name="product-tab-panel" mode="out-in">
          <div :key="panelKey" class="product-lineup-body">
            <div v-if="displayCards.length" class="product-lineup">
              <div ref="trackRef" class="product-lineup__track" @scroll="handleScroll">
                <article
                  v-for="card in displayCards"
                  :key="card.key"
                  class="product-lineup__card-host"
                >
                  <a
                    class="product-lineup__card"
                    :href="isDecorationPreview ? undefined : card.href"
                    @click="handleProductClick($event)"
                  >
                    <div class="product-lineup__media">
                      <img
                        v-if="card.image"
                        :src="card.image"
                        :alt="card.alt"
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
                        <span class="product-lineup__name" v-html="card.title" />
                        <span v-if="card.icon" class="product-lineup__chip">
                          <img :src="card.icon" alt="" />
                        </span>
                      </div>

                      <div class="product-lineup__hover">
                        <div class="product-lineup__hover-img">
                          <img v-if="card.hoverImage" :src="card.hoverImage" alt="" />
                          <div v-else class="product-lineup__hover-fallback">
                            {{ stripHtml(card.title) || 'ECX' }}
                          </div>
                        </div>
                        <div class="product-lineup__hover-copy">
                          <div class="product-lineup__hover-top">
                            <h3 class="font-['Noto_Sans_SC']" v-html="card.title" />
                            <span v-if="card.rating" class="product-lineup__rate">
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 10 10"
                                fill="none"
                                aria-hidden="true"
                              >
                                <path
                                  d="M5 0.8L6.19 3.22L8.86 3.61L6.93 5.49L7.39 8.14L5 6.88L2.61 8.14L3.07 5.49L1.14 3.61L3.81 3.22L5 0.8Z"
                                  fill="currentColor"
                                />
                              </svg>
                              <span>{{ card.rating }}</span>
                            </span>
                          </div>
                          <p
                            v-if="card.desc"
                            class="product-lineup__desc"
                            v-html="card.desc"
                          />
                          <div class="product-lineup__hover-foot">
                            <div
                              v-if="settings.showPrice && card.priceLabel"
                              class="product-lineup__price"
                            >
                              {{ card.priceLabel }}
                            </div>
                            <span class="product-lineup__buy">{{ buyLabel }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </article>
              </div>

              <div class="product-lineup__controls">
                <div class="product-lineup__progress" aria-hidden="true">
                  <span class="product-lineup__progress-bar" :style="progressStyle" />
                </div>
                <div class="product-lineup__arrows">
                  <button
                    type="button"
                    class="product-lineup__arrow"
                    :disabled="!canScrollPrev"
                    aria-label="prev"
                    @click="scrollByPage(-1)"
                  >
                    <ChevronLeft :size="20" :stroke-width="1.6" />
                  </button>
                  <button
                    type="button"
                    class="product-lineup__arrow"
                    :disabled="!canScrollNext"
                    aria-label="next"
                    @click="scrollByPage(1)"
                  >
                    <ChevronRight :size="20" :stroke-width="1.6" />
                  </button>
                </div>
              </div>
            </div>

            <div
              v-else-if="pending"
              class="flex min-h-[280px] items-center justify-center"
            >
              <span class="product-tab-spinner" aria-hidden="true" />
            </div>

            <div
              v-else
              class="flex min-h-[220px] items-center justify-center rounded-xl border border-dashed border-neutral-300 text-sm text-neutral-400"
            >
              {{ t('1e2ff869.78f678') }}
            </div>
          </div>
        </Transition>
      </DecorationBlockHost>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import type { IProduct } from '~/components/BCProductCard/types'
import type { DecorationSection } from '~/decoration-engine/types/decoration'
import { useDecorationEditOptional } from '~/decoration-engine/composables/useDecorationEditContext'
import { useDecorationPreview } from '~/decoration-engine/composables/useDecorationPreview'
import { useDecorationReveal } from '~/decoration-engine/composables/useDecorationReveal'
import { itemApiClient } from '~/infrastructure/http/clients/ItemApiClient'
import { ProductTransformer } from '~/infrastructure/transformers/productTransformer'
import { getApiCountryCodeByLocale } from '~/shared/localeConfig'
import {
  resolveSectionColorScheme,
  resolveSectionPaddingClass,
} from '~/decoration-engine/utils/sectionAppearance'
import {
  resolveBlockSettings,
  resolveSectionSettings,
} from '~/decoration-engine/utils/resolveSettings'
import { formatMoneyFen } from '~/utils/currencyFormat'

interface ProductTabSnapshot {
  item_id?: string | number
  item_name?: string
  pics?: string[] | string
  price?: number | string
  image?: string
  icon?: string
  title?: string
  desc?: string
  rating?: string
}

interface ProductTabItem {
  id: string
  label: string
  productIds: string[]
  snapshots: ProductTabSnapshot[]
  limit: number
}

interface LineupCard {
  key: string
  itemId: string
  title: string
  desc: string
  rating: string
  image: string
  icon: string
  hoverImage: string
  alt: string
  href?: string
  priceLabel: string
}

const props = defineProps<{
  section: DecorationSection
  sectionId: string
  isPreview?: boolean
}>()

const { focusBlock } = useDecorationPreview()
const editCtx = useDecorationEditOptional()
const { locale, t } = useI18n()
const localePath = useLocalePath()
const { rootRef, isRevealed } = useDecorationReveal()
const countryCode = computed(() => getApiCountryCodeByLocale(locale.value))
const generatedKeyPattern = /^[a-f0-9]{8}\.[a-f0-9]{6}$/
const isDecorationPreview = computed(() => Boolean(props.isPreview))
const trackRef = ref<HTMLElement | null>(null)
const scrollProgress = ref(0)
const canScrollPrev = ref(false)
const canScrollNext = ref(false)
const buyLabel = computed(() => t('1e2ff869.bdc336'))

function translateIfGeneratedKey(value: string) {
  return generatedKeyPattern.test(value) ? t(value) : value
}

function stripHtml(value: string) {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function hasRichTextStyle(html: string) {
  const value = String(html || '')
  return (
    /style\s*=\s*["'][^"']*(?:color|font-weight|font-style)/i.test(value) ||
    /<(?:b|strong|i|em|font)\b/i.test(value)
  )
}

function firstPic(pics: ProductTabSnapshot['pics']) {
  if (Array.isArray(pics)) return pics.find((pic) => typeof pic === 'string' && pic) || ''
  return typeof pics === 'string' ? pics : ''
}

const settings = computed(() => {
  const raw = resolveSectionSettings('product-tab-shelf', props.section.settings)
  const headerLayout = ['stack', 'split', 'stack-center'].includes(String(raw.header_layout))
    ? String(raw.header_layout)
    : 'stack'
  const alignment = ['left', 'center', 'right'].includes(String(raw.alignment))
    ? String(raw.alignment)
    : 'left'
  return {
    title: translateIfGeneratedKey(String(raw.title || '')),
    headerLayout,
    alignment,
    fullWidth: raw.full_width === true,
    showPrice: raw.show_price !== false,
    paddingTop: String(raw.padding_top || 'm'),
    paddingBottom: String(raw.padding_bottom || 'm'),
  }
})

const headerLayoutClasses = computed(() => {
  const layout = settings.value.headerLayout
  if (layout === 'split') return ['is-split']
  if (layout === 'stack-center') return ['is-stack', 'is-align-center']
  const align = settings.value.alignment
  return [
    'is-stack',
    align === 'center' ? 'is-align-center' : align === 'right' ? 'is-align-right' : 'is-align-left',
  ]
})

const blockOrder = computed(() => {
  const order = Array.isArray(props.section.block_order)
    ? props.section.block_order
    : Array.isArray((props.section as any).blockOrder)
      ? (props.section as any).blockOrder
      : []
  return order.map((id: unknown) => String(id)).filter(Boolean)
})

const tabs = computed<ProductTabItem[]>(() =>
  blockOrder.value
    .map((blockId: string, index: number) => {
      const block = props.section.blocks?.[blockId]
      if (!block || block.disabled || block.type !== 'product-tab') return null
      const blockSettings = resolveBlockSettings(block.type, block.settings)
      const rawProductIds = Array.isArray(blockSettings.product_ids)
        ? blockSettings.product_ids
        : []
      const rawSnapshots = Array.isArray(blockSettings.product_snapshots)
        ? (blockSettings.product_snapshots as ProductTabSnapshot[])
        : []
      const rawLimit = Number(blockSettings.limit ?? 8)
      return {
        id: blockId,
        label: translateIfGeneratedKey(String(blockSettings.tab_label || `Tab ${index + 1}`)),
        productIds: rawProductIds.map((id) => String(id)).filter(Boolean),
        snapshots: rawSnapshots,
        limit: Number.isFinite(rawLimit) ? Math.min(24, Math.max(2, rawLimit)) : 8,
      }
    })
    .filter((tab: ProductTabItem | null): tab is ProductTabItem => Boolean(tab))
)

const activeTabId = ref('')

watchEffect(() => {
  const tabIds = tabs.value.map((tab) => tab.id)
  if (!tabIds.length) return
  const highlightedBlock = editCtx ? unref(editCtx.highlightedBlock) : undefined
  if (
    highlightedBlock?.sectionId === props.sectionId &&
    highlightedBlock.blockId &&
    tabIds.includes(highlightedBlock.blockId)
  ) {
    activeTabId.value = highlightedBlock.blockId
    return
  }
  if (!tabIds.includes(activeTabId.value)) {
    activeTabId.value = tabIds[0] || ''
  }
})

const activeTab = computed(
  () => tabs.value.find((tab) => tab.id === activeTabId.value) || tabs.value[0]
)

const queryKey = computed(() => {
  const tab = activeTab.value
  if (!tab) return `${props.sectionId}-empty`
  return `${props.sectionId}-${tab.id}-${tab.productIds.slice(0, tab.limit).join(',')}`
})

function unwrapBatchItems(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []
  const record = payload as Record<string, unknown>
  if (Array.isArray(record.list)) return record.list
  if (Array.isArray(record.data)) return record.data
  return []
}

function sortProductsByTabOrder(products: IProduct[], productIds: string[]) {
  const productOrderMap = new Map(products.map((product) => [String(product.itemId), product]))
  return productIds
    .map((itemId) => productOrderMap.get(String(itemId)))
    .filter((product): product is IProduct => Boolean(product))
}

async function loadProductsForTab(tab: ProductTabItem): Promise<IProduct[]> {
  const productIds = tab.productIds.slice(0, tab.limit)
  if (!productIds.length) return []
  try {
    const batchItems = await itemApiClient.getItemsBatch(productIds)
    const normalizedBatchItems = unwrapBatchItems(batchItems)
    const validBatchItems = ProductTransformer.validateProductList(normalizedBatchItems)
    return sortProductsByTabOrder(ProductTransformer.toModelList(validBatchItems), productIds)
  } catch (error) {
    if (import.meta.dev) {
      console.warn('[ProductTabShelf] batch products failed', error)
    }
    return []
  }
}

const { data: productsData, pending } = await useAsyncData(
  () => `product-tab-shelf-${countryCode.value}-${queryKey.value}`,
  async (): Promise<IProduct[]> => {
    const tab = activeTab.value
    if (!tab || !tab.productIds.length) return []
    try {
      return await loadProductsForTab(tab)
    } catch {
      return []
    }
  },
  {
    default: () => [],
    watch: [queryKey, countryCode],
    server: !props.isPreview,
  }
)

const liveProductMap = computed(() => {
  const map = new Map<string, IProduct>()
  for (const product of productsData.value || []) {
    map.set(String(product.itemId), product)
  }
  return map
})

const displayCards = computed<LineupCard[]>(() => {
  const tab = activeTab.value
  if (!tab) return []
  const snapshotMap = new Map(
    tab.snapshots
      .filter((item) => item?.item_id != null)
      .map((item) => [String(item.item_id), item])
  )
  const ids = tab.productIds.slice(0, tab.limit)
  if (!ids.length && isDecorationPreview.value) {
    return Array.from({ length: 3 }, (_, index) => ({
      key: `placeholder-${index}`,
      itemId: `placeholder-${index}`,
      title: t('1e2ff869.d40a0d'),
      desc: '',
      rating: '4.9',
      image: '',
      icon: '',
      hoverImage: '',
      alt: 'product',
      href: undefined,
      priceLabel: '',
    }))
  }

  return ids
    .map((itemId) => {
      const snapshot = snapshotMap.get(String(itemId))
      const live = liveProductMap.value.get(String(itemId))
      const productName =
        translateIfGeneratedKey(String(snapshot?.item_name || live?.itemName || itemId))
      const titleRaw = translateIfGeneratedKey(String(snapshot?.title || ''))
      const title = titleRaw || productName
      const desc = translateIfGeneratedKey(String(snapshot?.desc || ''))
      const icon = String(snapshot?.icon || firstPic(snapshot?.pics) || live?.img || '')
      const image = String(snapshot?.image || '')
      const priceCents = Number(live?.price ?? snapshot?.price ?? 0)
      return {
        key: `${tab.id}-${itemId}`,
        itemId: String(itemId),
        title,
        desc,
        rating: String(snapshot?.rating || '').trim(),
        image,
        icon,
        hoverImage: icon || live?.img || image,
        alt: stripHtml(title) || productName,
        href: localePath(`/products/${itemId}` as any),
        priceLabel: Number.isFinite(priceCents) && priceCents > 0 ? formatMoneyFen(priceCents) : '',
      } satisfies LineupCard
    })
    .filter((card) => Boolean(card.itemId))
})

const panelKey = computed(() => `${activeTabId.value || 'empty'}-${queryKey.value}`)

const progressStyle = computed(() => ({
  width: `${Math.max(18, Math.min(100, scrollProgress.value * 100 || 18))}%`,
}))

const sectionOuterClasses = computed(() => [
  'w-full',
  resolveSectionPaddingClass(settings.value.paddingTop, 'top'),
  resolveSectionPaddingClass(settings.value.paddingBottom, 'bottom'),
  'bg-[var(--section-background)] text-[var(--section-foreground)]',
])

const sectionInnerClasses = computed(() => [
  settings.value.fullWidth
    ? 'w-full max-w-none px-5 md:px-8'
    : 'mx-auto w-full max-w-[1200px] px-5 md:px-8',
])

const sectionThemeStyle = computed(() => {
  const raw = resolveSectionSettings('product-tab-shelf', props.section.settings)
  const scheme = resolveSectionColorScheme(raw.color_scheme)
  return {
    '--section-background': scheme.background,
    '--section-foreground': scheme.foreground,
    '--section-muted-foreground': scheme.mutedForeground,
    '--section-soft-background': scheme.softBackground,
    '--section-active-background': scheme.activeBackground,
    '--section-active-foreground': scheme.activeForeground,
  }
})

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
  const amount = Math.max(280, Math.floor(el.clientWidth * 0.8))
  el.scrollBy({ left: amount * direction, behavior: 'smooth' })
}

function handleTabClick(event: MouseEvent, tabId: string) {
  activeTabId.value = tabId
  if (!isDecorationPreview.value) return
  event.preventDefault()
  event.stopPropagation()
  focusBlock(props.sectionId, tabId)
}

function handleProductClick(event: MouseEvent) {
  if (!isDecorationPreview.value) return
  event.preventDefault()
  event.stopPropagation()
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
  () => displayCards.value.length,
  async () => {
    await nextTick()
    bindTrackObserver()
  }
)
</script>

<style scoped>
.product-lineup-head {
  display: flex;
  gap: 18px;
  margin-bottom: 32px;
}

.product-lineup-head.is-stack {
  flex-direction: column;
}

.product-lineup-head.is-align-left {
  align-items: flex-start;
  text-align: left;
}

.product-lineup-head.is-align-center {
  align-items: center;
  text-align: center;
}

.product-lineup-head.is-align-right {
  align-items: flex-end;
  text-align: right;
}

.product-lineup-head.is-split {
  flex-direction: row;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}

.product-lineup-head.is-align-left .product-lineup-nav {
  justify-content: flex-start;
}

.product-lineup-head.is-align-center .product-lineup-nav {
  justify-content: center;
}

.product-lineup-head.is-align-right .product-lineup-nav,
.product-lineup-head.is-split .product-lineup-nav {
  justify-content: flex-end;
}

.product-lineup-title {
  margin: 0;
  font-size: 28px;
  line-height: 1.25;
  letter-spacing: -0.02em;
}

.product-lineup-title.is-theme-colored {
  color: var(--section-foreground);
  font-weight: 400;
}

.product-lineup-title :deep(p),
.product-lineup-title :deep(div) {
  margin: 0;
}

.product-lineup-title :deep(b),
.product-lineup-title :deep(strong) {
  font-weight: 700;
}

.product-lineup-title :deep(i),
.product-lineup-title :deep(em) {
  font-style: italic;
}

.product-lineup-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 767px) {
  .product-lineup-head.is-split {
    flex-direction: column;
    align-items: flex-start;
  }

  .product-lineup-head.is-split .product-lineup-nav {
    justify-content: flex-start;
  }
}

.product-lineup-tab {
  border: 1px solid color-mix(in srgb, var(--section-foreground) 14%, transparent);
  border-radius: 999px;
  background: transparent;
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.2;
  transition:
    background-color 0.22s ease,
    border-color 0.22s ease;
}

.product-lineup-tab-label {
  transition: color 0.22s ease;
}

/* 仅纯文本时跟楼层配色；一旦富文本带了颜色/加粗就不再覆盖 */
.product-lineup-tab-label.is-theme-colored {
  color: var(--section-muted-foreground);
}

.product-lineup-tab-label :deep(p),
.product-lineup-tab-label :deep(div) {
  margin: 0;
}

.product-lineup-tab-label :deep(b),
.product-lineup-tab-label :deep(strong) {
  font-weight: 700;
}

.product-lineup-tab-label :deep(i),
.product-lineup-tab-label :deep(em) {
  font-style: italic;
}

.product-lineup-tab:hover {
  border-color: color-mix(in srgb, var(--section-foreground) 28%, transparent);
}

.product-lineup-tab:hover .product-lineup-tab-label.is-theme-colored {
  color: var(--section-foreground);
}

.product-lineup-tab.is-active {
  background: var(--section-active-background);
  border-color: var(--section-active-background);
}

.product-lineup-tab.is-active .product-lineup-tab-label.is-theme-colored {
  color: var(--section-active-foreground);
}

.product-lineup__track {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding-bottom: 2px;
}

.product-lineup__track::-webkit-scrollbar {
  display: none;
}

.product-lineup__card-host {
  flex: 0 0 min(320px, 78vw);
  width: min(320px, 78vw);
  scroll-snap-align: start;
}

@media (min-width: 768px) {
  .product-lineup__card-host {
    flex-basis: calc((100% - 40px) / 3);
    width: calc((100% - 40px) / 3);
  }
}

.product-lineup__card {
  display: block;
  height: 100%;
  color: inherit;
  text-decoration: none;
}

.product-lineup__media {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 16px;
  background: var(--section-soft-background);
}

.product-lineup__image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.product-lineup__gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    transparent 45%,
    color-mix(in srgb, var(--section-foreground) 72%, transparent) 100%
  );
  pointer-events: none;
  transition: opacity 0.28s ease;
}

.product-lineup__caption {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  padding: 0 18px 18px;
  transition: opacity 0.28s ease;
}

.product-lineup__name {
  max-width: calc(100% - 64px);
  color: #fff;
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.35;
  letter-spacing: 0.01em;
}

.product-lineup__name :deep(p),
.product-lineup__name :deep(div) {
  margin: 0;
}

.product-lineup__chip {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 10px;
  background: var(--section-background);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.16);
}

.product-lineup__chip img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-lineup__hover {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  background: var(--section-soft-background);
  color: var(--section-foreground);
  opacity: 0;
  transition: opacity 0.28s ease;
  pointer-events: none;
}

.product-lineup__card:hover .product-lineup__hover,
.product-lineup__card:focus-visible .product-lineup__hover {
  opacity: 1;
  pointer-events: auto;
}

.product-lineup__card:hover .product-lineup__image {
  transform: scale(1.03);
}

.product-lineup__card:hover .product-lineup__caption,
.product-lineup__card:hover .product-lineup__gradient,
.product-lineup__card:focus-visible .product-lineup__caption,
.product-lineup__card:focus-visible .product-lineup__gradient {
  opacity: 0;
}

.product-lineup__hover-img {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  align-items: center;
  justify-content: center;
  padding: 28px 24px 12px;
}

.product-lineup__hover-img img {
  max-width: 68%;
  max-height: 220px;
  object-fit: contain;
}

.product-lineup__hover-fallback {
  display: flex;
  height: 120px;
  width: 120px;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  background: color-mix(in srgb, var(--section-foreground) 6%, transparent);
  color: var(--section-muted-foreground);
  font-size: 18px;
  font-weight: 500;
}

.product-lineup__hover-copy {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 4px 22px 24px;
}

.product-lineup__hover-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.product-lineup__hover-top h3 {
  margin: 0;
  flex: 1;
  font-size: 18px;
  font-weight: 500;
  line-height: 1.35;
  color: var(--section-foreground);
}

.product-lineup__hover-top h3 :deep(p),
.product-lineup__hover-top h3 :deep(div) {
  margin: 0;
}

.product-lineup__rate {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding-top: 4px;
  color: var(--section-foreground);
  font-size: 13px;
  font-weight: 500;
  opacity: 0.88;
}

.product-lineup__desc {
  margin: 0;
  color: var(--section-muted-foreground);
  font-size: 13px;
  line-height: 1.55;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.product-lineup__desc :deep(p),
.product-lineup__desc :deep(div) {
  margin: 0;
}

.product-lineup__hover-foot {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  margin-top: 6px;
}

.product-lineup__price {
  color: var(--section-foreground);
  font-family: Inter, 'Noto Sans SC', sans-serif;
  font-size: 18px;
  font-weight: 500;
  line-height: 1.2;
}

.product-lineup__buy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0 14px;
  border: 1px solid color-mix(in srgb, var(--section-foreground) 22%, transparent);
  border-radius: 4px;
  color: var(--section-foreground);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.02em;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
}

.product-lineup__card:hover .product-lineup__buy {
  background: var(--section-active-background);
  border-color: var(--section-active-background);
  color: var(--section-active-foreground);
}

.product-lineup__controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 20px;
}

.product-lineup__progress {
  width: 88px;
  height: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--section-foreground) 14%, transparent);
}

.product-lineup__progress-bar {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--section-foreground);
  transition: width 0.25s ease;
}

.product-lineup__arrows {
  display: flex;
  align-items: center;
  gap: 4px;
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
  color: var(--section-muted-foreground);
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.product-lineup__arrow:hover:not(:disabled) {
  color: var(--section-foreground);
  background: color-mix(in srgb, var(--section-foreground) 6%, transparent);
}

.product-lineup__arrow:disabled {
  opacity: 0.32;
  cursor: default;
}

.product-tab-panel-enter-active,
.product-tab-panel-leave-active {
  transition:
    opacity 0.28s ease,
    transform 0.28s ease;
}

.product-tab-panel-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.product-tab-panel-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.product-tab-spinner {
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  border: 2px solid color-mix(in srgb, var(--section-foreground) 14%, transparent);
  border-top-color: var(--section-foreground);
  animation: product-tab-spin 0.7s linear infinite;
}

@keyframes product-tab-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (min-width: 768px) {
  .product-lineup-title {
    font-size: 40px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .product-lineup__hover,
  .product-lineup__caption,
  .product-lineup__gradient,
  .product-lineup__image,
  .product-tab-panel-enter-active,
  .product-tab-panel-leave-active {
    transition: none !important;
  }

  .product-lineup__track {
    scroll-behavior: auto;
  }
}
</style>
