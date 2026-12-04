<template>
  <section
    ref="rootRef"
    class="w-full deco-reveal"
    :class="[sectionThemeClasses, { 'is-inview': isRevealed }]"
    :style="sectionStyle"
    data-section-type="faq"
  >
    <div :class="innerClasses">
      <div
        v-if="settings.title || settings.subtitle"
        class="mb-8 space-y-2 md:mb-10"
        :class="headerClasses"
      >
        <h2
          v-if="settings.title"
          class="font-['Noto_Sans_SC'] text-[28px] font-semibold leading-tight text-[var(--section-foreground)] md:text-[34px]"
          v-html="settings.title"
        />
        <div
          v-if="settings.subtitle"
          class="max-w-[720px] text-sm text-[var(--section-foreground)]/65 md:text-base"
          v-html="settings.subtitle"
        />
      </div>

      <div
        v-if="isPending && !entries.length"
        class="space-y-3"
        role="status"
        :aria-label="t('decoration.faq.loading')"
      >
        <div
          v-for="row in 3"
          :key="row"
          class="h-14 animate-pulse rounded-md bg-[var(--section-foreground)]/5"
        />
      </div>

      <div v-else-if="entries.length" class="w-full">
        <component
          :is="entry.blockId ? DecorationBlockHost : 'div'"
          v-for="entry in entries"
          :key="entry.id"
          v-bind="hostProps(entry)"
          class="faq-item border-b border-[var(--section-foreground)]/10"
        >
          <component
            :is="rowTag(entry)"
            v-if="isLinkMode"
            :href="rowHref(entry)"
            :target="rowTarget(entry)"
            :rel="rowRel(entry)"
            class="faq-link-row flex items-center justify-between gap-6 py-6 transition-opacity hover:opacity-70 md:py-[30px]"
          >
            <span
              class="faq-question min-w-0 flex-1 text-[20px] font-bold leading-tight text-[var(--section-foreground)] md:text-2xl"
              v-html="entry.question"
            />
            <svg
              class="faq-arrow h-5 w-5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </component>

          <template v-else>
            <button
              :id="questionId(entry.id)"
              type="button"
              class="faq-question flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] leading-7 text-[var(--section-foreground)]/90 md:text-[17px]"
              :aria-expanded="isOpen(entry.id)"
              :aria-controls="answerId(entry.id)"
              @click="toggle(entry.id)"
            >
              <span class="min-w-0 flex-1" v-html="entry.question" />
              <span
                class="faq-toggle-icon shrink-0"
                :class="{ 'is-open': isOpen(entry.id) }"
                aria-hidden="true"
              />
            </button>
            <div
              :id="answerId(entry.id)"
              class="faq-collapse"
              :class="{ 'is-open': isOpen(entry.id) }"
              role="region"
              :aria-labelledby="questionId(entry.id)"
              :aria-hidden="isOpen(entry.id) ? undefined : 'true'"
              :inert="!isOpen(entry.id)"
            >
              <div class="overflow-hidden">
                <div
                  class="faq-answer pb-4 pl-[18px] text-[13px] leading-6 text-[var(--section-foreground)]/60 md:text-[15px]"
                  v-html="entry.answer"
                />
              </div>
            </div>
          </template>
        </component>
      </div>

      <div
        v-else
        class="flex min-h-[160px] items-center justify-center rounded-xl border border-dashed border-[var(--section-foreground)]/20 text-sm text-[var(--section-foreground)]/45"
      >
        {{ t('decoration.faq.empty') }}
      </div>

      <div
        v-if="settings.note"
        class="mt-6 text-[13px] leading-[21px] text-[var(--section-foreground)]/55"
        v-html="settings.note"
      />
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
import { resolveFaqEntries, type FaqEntry } from '~/decoration-engine/utils/faqContent'
import { useFaqData } from '~/decoration-engine/composables/useFaqData'
import {
  createDecorationLinkResolver,
  normalizeDecorationLink,
  type DecorationLinkValue,
} from '~/decoration-engine/utils/resolveDecorationLink'

type FaqRenderEntry = FaqEntry & {
  blockId?: string
  link?: DecorationLinkValue
}

const props = defineProps<{
  section: DecorationSection
  sectionId: string
  isPreview?: boolean
}>()

const { t } = useI18n()
const localePath = useLocalePath()
const linkResolver = createDecorationLinkResolver((path) => localePath(path as any))
const { rootRef, isRevealed } = useDecorationReveal()

const generatedKeyPattern = /^[a-f0-9]{8}\.[a-f0-9]{6}$/

function translateIfGeneratedKey(value: string) {
  return generatedKeyPattern.test(value) ? t(value) : value
}

const rawSettings = computed(() => resolveSectionSettings('faq', props.section.settings))

const settings = computed(() => {
  const raw = rawSettings.value
  return {
    title: translateIfGeneratedKey(String(raw.title || '')),
    subtitle: translateIfGeneratedKey(String(raw.subtitle || '')),
    headerAlignment: String(raw.header_alignment || 'center'),
    displayMode: String(raw.display_mode || 'expand'),
    defaultOpenFirst: raw.default_open_first === true,
    contentSource: String(raw.content_source || 'auto'),
    note: translateIfGeneratedKey(String(raw.note || '')),
    fullWidth: raw.full_width === true,
  }
})

const isLinkMode = computed(() => settings.value.displayMode === 'link')

const fallbackEntries = computed<FaqRenderEntry[]>(() =>
  (props.section.block_order || [])
    .map((blockId) => {
      const block = props.section.blocks?.[blockId]
      if (!block || block.disabled || block.type !== 'faq-item') return null
      const s = resolveBlockSettings(block.type, block.settings)
      const question = String(s.question || '')
      if (!question) return null
      return {
        id: blockId,
        blockId,
        question: translateIfGeneratedKey(question),
        answer: translateIfGeneratedKey(String(s.answer || '')),
        url: '',
        link: normalizeDecorationLink(s.link as DecorationLinkValue),
      }
    })
    .filter((entry): entry is FaqRenderEntry => entry !== null)
)

const { entries: remoteEntries, pending: isPending } = useFaqData({
  sectionId: props.sectionId,
  enabled: computed(() => settings.value.contentSource !== 'config'),
})

const entries = computed<FaqRenderEntry[]>(() =>
  resolveFaqEntries({
    source: settings.value.contentSource,
    remote: remoteEntries.value,
    fallback: fallbackEntries.value,
  }) as FaqRenderEntry[]
)

const openIds = ref<string[]>([])
let userToggled = false

watch(
  entries,
  (list) => {
    if (userToggled || isLinkMode.value) return
    openIds.value = settings.value.defaultOpenFirst && list.length ? [list[0]!.id] : []
  },
  { immediate: true }
)

function isOpen(id: string) {
  return openIds.value.includes(id)
}

function toggle(id: string) {
  userToggled = true
  openIds.value = isOpen(id)
    ? openIds.value.filter((item) => item !== id)
    : [...openIds.value, id]
}

function safeId(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, '-')
}

function questionId(id: string) {
  return `faq-q-${props.sectionId}-${safeId(id)}`
}

function answerId(id: string) {
  return `faq-a-${props.sectionId}-${safeId(id)}`
}

function hostProps(entry: FaqRenderEntry) {
  return entry.blockId ? { sectionId: props.sectionId, blockId: entry.blockId } : {}
}

function linkValue(entry: FaqRenderEntry): DecorationLinkValue {
  if (entry.blockId) return entry.link || {}
  return entry.url || ''
}

function rowHref(entry: FaqRenderEntry) {
  return linkResolver.resolveHref(linkValue(entry), { preview: props.isPreview })
}

function rowTag(entry: FaqRenderEntry) {
  return rowHref(entry) ? 'a' : 'div'
}

function rowTarget(entry: FaqRenderEntry) {
  return linkResolver.isExternalHref(linkValue(entry), { preview: props.isPreview })
    ? '_blank'
    : undefined
}

function rowRel(entry: FaqRenderEntry) {
  return rowTarget(entry) ? 'noopener noreferrer' : undefined
}

const headerClasses = computed(() =>
  settings.value.headerAlignment === 'center' ? 'text-center' : 'text-left'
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

<style scoped>
.faq-answer :deep(a) {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.faq-toggle-icon {
  position: relative;
  width: 12px;
  height: 12px;
}

.faq-toggle-icon::before,
.faq-toggle-icon::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  width: 12px;
  height: 1px;
  background: currentColor;
  transform: translateY(-50%);
  transition: transform 0.2s ease;
}

.faq-toggle-icon::after {
  transform: translateY(-50%) rotate(90deg);
}

.faq-toggle-icon.is-open::after {
  transform: translateY(-50%) rotate(0deg);
}

.faq-collapse {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.25s ease;
}

.faq-collapse.is-open {
  grid-template-rows: 1fr;
}

@media (prefers-reduced-motion: reduce) {
  .faq-collapse,
  .faq-toggle-icon::before,
  .faq-toggle-icon::after {
    transition: none;
  }
}
</style>
