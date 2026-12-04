<template>
  <div class="w-full">
    <header
      ref="headerRef"
      class="deco-reveal-soft deco-header-surface text-[var(--section-foreground)]"
      :class="[sectionClasses, { 'is-inview': headerRevealed, 'is-scrolled': isHeaderScrolled }]"
      :style="sectionStyle"
      data-section-type="header"
    >
    <div :class="innerClasses">
      <div class="col-start-1 row-start-1 flex items-center gap-3 lg:gap-6">
        <a v-if="isLogoLeft && isExternalLogoLink" :href="logoLink" class="flex items-center">
          <img :src="logoUrl" :alt="section.title || 'logo'" class="h-[90px] w-auto max-w-full object-contain" />
        </a>
        <NuxtLink v-else-if="isLogoLeft" :to="resolvedLogoLink" class="flex items-center">
          <img :src="logoUrl" :alt="section.title || 'logo'" class="h-[90px] w-auto max-w-full object-contain" />
        </NuxtLink>

        <button
          type="button"
          class="flex h-5 w-5 items-center justify-center text-current transition-opacity hover:opacity-70"
          :aria-label="t('48ec697b.e5f71f')"
          @click="emit('open-search')"
        >
          <Icon name="i-heroicons-magnifying-glass" class="h-5 w-5" />
        </button>
        <button
          type="button"
          class="flex h-5 w-5 items-center justify-center text-current transition-opacity hover:opacity-70"
          :class="showDesktopNav ? 'md:hidden' : ''"
          :aria-label="t('48ec697b.4ccbdc')"
          @click="emit('open-category-nav')"
        >
          <Icon name="i-heroicons-bars-3" class="h-5 w-5" />
        </button>
      </div>

      <nav
        v-if="showDesktopNav && isLogoLeft"
        class="col-start-2 row-start-1 hidden min-w-0 items-center justify-self-center md:flex"
        data-testid="decoration-header-desktop-nav"
      >
        <DecorationHeaderDesktopNav
          :items="menuItems"
          :mode="menuTypeDesktop"
          :overlay-fixed="isHeaderFixed"
          :panel-background="headerColors.background"
          :panel-foreground="headerColors.foreground"
          @open-change="onDesktopNavOpenChange"
        />
      </nav>

      <a
        v-else-if="!isLogoLeft && isExternalLogoLink"
        :href="logoLink"
        class="col-start-2 row-start-1 flex items-center justify-self-center"
      >
        <img :src="logoUrl" :alt="section.title || 'logo'" class="h-[90px] w-auto max-w-full object-contain" />
      </a>
      <NuxtLink
        v-else-if="!isLogoLeft"
        :to="resolvedLogoLink"
        class="col-start-2 row-start-1 flex items-center justify-self-center"
      >
        <img :src="logoUrl" :alt="section.title || 'logo'" class="h-[90px] w-auto max-w-full object-contain" />
      </NuxtLink>

      <div class="col-start-3 row-start-1 flex h-5 items-center justify-end gap-3 lg:gap-6">
        <button
          type="button"
          class="relative flex h-5 w-5 items-center justify-center self-stretch text-current transition-opacity hover:opacity-70"
          :aria-label="cartAriaLabel"
          @click="emit('open-mini-cart')"
        >
          <ECShoppingBagIcon class="h-[18px] w-[17px] text-current" :count="cartItemCount" />
        </button>
        <HeaderUserEntry
          :guest-aria-label="t('48ec697b.1fd02a')"
          variant="decoration"
          @click="emit('open-user')"
        />
        <div
          v-if="showLanguageSelector"
          ref="languageMenuRef"
          class="relative"
          data-testid="decoration-header-language"
        >
          <button
            type="button"
            class="flex h-5 w-5 items-center justify-center text-current transition-opacity hover:opacity-70"
            :aria-label="t('48ec697b.295bb7')"
            @click="toggleLanguageMenu"
          >
            <Icon name="i-heroicons-globe-alt" class="h-5 w-5" />
          </button>

          <Transition
            enter-active-class="transition ease-out duration-100"
            enter-from-class="scale-95 opacity-0"
            enter-to-class="scale-100 opacity-100"
            leave-active-class="transition ease-in duration-75"
            leave-from-class="scale-100 opacity-100"
            leave-to-class="scale-95 opacity-0"
          >
            <div
              v-if="showLanguageMenu"
              class="absolute right-0 top-full z-50 mt-2 w-40 rounded-lg border border-neutral-200 bg-white py-2 text-neutral-900 shadow-lg"
            >
              <button
                v-for="lang in availableLocales"
                :key="lang.code"
                type="button"
                class="flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors hover:bg-neutral-100"
                :class="
                  currentLocale === lang.code ? 'font-medium text-neutral-950' : 'text-neutral-600'
                "
                @click="switchLanguage(lang.code)"
              >
                <span>{{ lang.name }}</span>
                <Icon
                  v-if="currentLocale === lang.code"
                  name="i-heroicons-check"
                  class="h-4 w-4 text-neutral-950"
                />
              </button>
            </div>
          </Transition>
        </div>
      </div>
    </div>

    <div
      v-if="showDesktopNav && !isLogoLeft"
      class="deco-header-nav-row mx-auto hidden w-full px-6 md:block"
      :class="isFullWidth ? 'max-w-none' : 'max-w-[1440px]'"
      data-testid="decoration-header-desktop-nav-row"
    >
      <DecorationHeaderDesktopNav
        :items="menuItems"
        :mode="menuTypeDesktop"
        :overlay-fixed="isHeaderFixed"
        :panel-background="headerColors.background"
        :panel-foreground="headerColors.foreground"
        @open-change="onDesktopNavOpenChange"
      />
    </div>
    </header>
  </div>
</template>

<script setup lang="ts">
import { useEventListener, useResizeObserver } from '@vueuse/core'
import HeaderUserEntry from '~/components/BCHeaderBar/HeaderUserEntry.vue'
import DecorationHeaderDesktopNav from '~/decoration-engine/components/sections/DecorationHeaderDesktopNav.vue'
import type { WebMenuItem, WebMenuPayload } from '~/decoration-engine/components/webMenuTypes'
import {
  resolveWebMenuRequestValue,
  useWebMenu,
} from '~/composables/useWebMenu'
import {
  resolveSectionColorScheme,
  resolveSectionPaddingClass,
} from '~/decoration-engine/utils/sectionAppearance'
import { useDecorationHeaderThemeSync } from '~/decoration-engine/composables/useDecorationHeaderThemeSync'
import type {
  DecorationHighlightedBlock,
  DecorationSection,
} from '~/decoration-engine/types/decoration'
import { LOCALE_DEFINITIONS, type AppLocaleCode } from '~/shared/localeConfig'
import { resolveSectionSettings } from '~/decoration-engine/utils/resolveSettings'
import {
  clearSiteLanguageSettingCache,
  fetchSiteLanguageSetting,
  getEnabledLocales,
  markUserPreferredLocale,
} from '~/utils/siteLanguageSetting'

type DesktopMenuType = 'drawer' | 'dropdown' | 'mega'

const props = defineProps<{
  section: DecorationSection
  sectionId: string
  isPreview?: boolean
  highlightedBlock?: DecorationHighlightedBlock | null
}>()

const headerRevealed = ref(false)
onMounted(() => {
  requestAnimationFrame(() => {
    headerRevealed.value = true
  })
})
const emit = defineEmits<{
  'open-category-nav': []
  'open-mini-cart': []
  'open-search': []
  'open-user': []
}>()

const { mallLogoDarkUrl } = await useMallGlobalSetting()
const localePath = useLocalePath()
const cartStore = useCartStore()
const cartItemCount = computed(() => cartStore.totalItems || 0)
const cartAriaLabel = computed(() => {
  const label = t('48ec697b.53754b')
  return cartItemCount.value > 0 ? `${label} (${cartItemCount.value})` : label
})
const settings = computed(() => resolveSectionSettings('header', props.section.settings))

const logoUrl = computed(() => String(settings.value.logoUrl || mallLogoDarkUrl.value))
const logoLink = computed(() => String(settings.value.logoLink || '/'))
const isExternalLogoLink = computed(() => /^https?:\/\//i.test(logoLink.value))
const resolvedLogoLink = computed(() => localePath(logoLink.value as any))
const logoPosition = computed(() =>
  settings.value.logo_position === 'left' ? 'left' : 'center'
)
const isLogoLeft = computed(() => logoPosition.value === 'left')
const isFullWidth = computed(() => settings.value.full_width === true)

const menuTypeDesktop = computed<DesktopMenuType>(() => {
  const raw = String(settings.value.menu_type_desktop || 'drawer')
  if (raw === 'dropdown' || raw === 'mega' || raw === 'drawer') return raw
  return 'drawer'
})

const menuRequestValue = computed(() => resolveWebMenuRequestValue(settings.value.menu))
const { data: menuData } = await useWebMenu(menuRequestValue)

/**
 * 未绑定菜单或接口暂无数据时的兜底项（对齐分类抽屉空菜单策略）。
 * 正式站 / 预览在 dropdown、mega 模式下都需要，否则只会剩汉堡，看起来像没生效。
 */
const desktopFallbackItems = computed<WebMenuItem[]>(() => [
  {
    id: -101,
    name: t('df37674e.7c85ce'),
    link_type: 'url',
    link_value: '/collections/new',
    children: [
      {
        id: -111,
        name: t('df37674e.6e4493'),
        link_type: 'url',
        link_value: '/collections/bags',
        children: [],
      },
      {
        id: -112,
        name: t('df37674e.7eff9d'),
        link_type: 'url',
        link_value: '/collections/women',
        children: [],
      },
    ],
  },
  {
    id: -102,
    name: t('df37674e.6f340b'),
    link_type: 'url',
    link_value: '/collections/men',
    children: [
      {
        id: -121,
        name: t('df37674e.7a502d'),
        link_type: 'url',
        link_value: '/collections/kids',
        children: [
          {
            id: -131,
            name: t('df37674e.874834'),
            link_type: 'url',
            link_value: '/collections/travel',
            children: [],
          },
        ],
      },
      {
        id: -122,
        name: t('df37674e.7035b2'),
        link_type: 'url',
        link_value: '/collections/jewelry-watches',
        children: [],
      },
    ],
  },
  {
    id: -103,
    name: t('df37674e.8cf901'),
    link_type: 'url',
    link_value: '/collections/fragrance-makeup',
    children: [],
  },
  {
    id: -104,
    name: t('df37674e.259752'),
    link_type: 'url',
    link_value: '/collections/home-living',
    children: [],
  },
])

const menuItems = computed(() => {
  const payload = menuData.value as WebMenuPayload | null | undefined
  const items = Array.isArray(payload?.items) ? payload.items : []
  if (items.length) return items
  if (menuTypeDesktop.value === 'dropdown' || menuTypeDesktop.value === 'mega') {
    return desktopFallbackItems.value
  }
  return []
})
const showDesktopNav = computed(
  () =>
    (menuTypeDesktop.value === 'dropdown' || menuTypeDesktop.value === 'mega') &&
    menuItems.value.length > 0
)
const showLanguageSelector = computed(
  () => settings.value.enable_language_selector !== false
)
const showLineSeparator = computed(() => settings.value.show_line_separator !== false)

function normalizeCssColor(value: unknown, fallback: string) {
  const raw = String(value || '').trim()
  if (!raw) return fallback
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(raw)) return raw
  if (/^(rgb|rgba|hsl|hsla)\(/i.test(raw)) return raw
  return fallback
}

function isDarkCssColor(color: string) {
  const hex = color.trim()
  const short = /^#([0-9a-fA-F]{3})$/.exec(hex)
  const full = /^#([0-9a-fA-F]{6})/.exec(hex)
  let r = 0
  let g = 0
  let b = 0
  if (short) {
    const [rs, gs, bs] = short[1].split('')
    r = parseInt(rs + rs, 16)
    g = parseInt(gs + gs, 16)
    b = parseInt(bs + bs, 16)
  } else if (full) {
    r = parseInt(full[1].slice(0, 2), 16)
    g = parseInt(full[1].slice(2, 4), 16)
    b = parseInt(full[1].slice(4, 6), 16)
  } else {
    const schemeToken = String(settings.value.color_scheme || 'scheme-1')
    return schemeToken === 'scheme-3' || schemeToken === 'scheme-4'
  }
  return (r * 299 + g * 587 + b * 114) / 1000 < 140
}

const { headerThemeOverride } = useDecorationHeaderThemeSync()

const stickyHeaderType = computed(() => String(settings.value.sticky_header_type || 'none'))
/** none = 随页面滚动；其余视为吸顶/fixed，叠在首屏上且无占位 */
const isHeaderFixed = computed(() => {
  const type = stickyHeaderType.value
  return type !== 'none' && type !== 'false' && type !== ''
})

const HEADER_BG_SCROLL_RANGE = 96
/** 超过该滚动进度后，改回 Header 自设色，不再跟随轮播联动 */
const HEADER_THEME_SYNC_SCROLL_LIMIT = 0.12

const headerRef = ref<HTMLElement | null>(null)
const headerHeight = ref(68)
/** 0→1：吸顶时随滚动渐显背景；非吸顶恒为 1 */
const headerScrollProgress = ref(1)
/** 展开下拉/mega 时 Header 条也铺上实色，与面板连成一体 */
const isDesktopNavOpen = ref(false)
const headerBgProgress = computed(() =>
  isDesktopNavOpen.value ? 1 : headerScrollProgress.value
)
const isHeaderScrolled = computed(() => headerBgProgress.value > HEADER_THEME_SYNC_SCROLL_LIMIT)
/** 仅吸顶且仍在顶部时，才吃轮播联动色；页面滑开后用导航自身配置 */
const useSyncedCarouselTheme = computed(
  () => isHeaderFixed.value && headerScrollProgress.value <= HEADER_THEME_SYNC_SCROLL_LIMIT
)

const headerColors = computed(() => {
  const scheme = resolveSectionColorScheme(settings.value.color_scheme)
  const baseBackground = normalizeCssColor(settings.value.background_color, scheme.background)
  const baseForeground = normalizeCssColor(settings.value.text_color, scheme.foreground)
  const override = useSyncedCarouselTheme.value ? headerThemeOverride.value : null
  const background = normalizeCssColor(override?.background, baseBackground)
  const foreground = normalizeCssColor(override?.foreground, baseForeground)
  return { background, foreground, isDark: isDarkCssColor(background) }
})

const sectionClasses = computed(() => [
  isHeaderFixed.value ? 'fixed top-0 left-0 right-0 z-50 w-full' : 'relative z-50 w-full',
  showLineSeparator.value && 'border-b border-solid',
  resolveSectionPaddingClass(settings.value.padding_top || 'xs', 'top'),
  resolveSectionPaddingClass(settings.value.padding_bottom || 'xs', 'bottom'),
])
const innerClasses = computed(() => [
  'mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-8 px-6',
  isFullWidth.value ? 'w-full max-w-none' : 'max-w-[1440px]',
])
const sectionStyle = computed(() => {
  const colors = headerColors.value
  const progress = headerBgProgress.value
  const borderProgress = showLineSeparator.value
    ? Math.min(1, Math.max(0, (progress - 0.15) / 0.85))
    : 0
  return {
    '--section-background': colors.background,
    '--section-foreground': colors.foreground,
    '--header-bg-progress': String(progress),
    '--header-border-progress': String(borderProgress),
    '--header-border-base': colors.isDark ? 'rgba(255, 255, 255, 0.1)' : '#e5e7eb',
  }
})

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

function onDesktopNavOpenChange(open: boolean) {
  isDesktopNavOpen.value = open
}

function syncHeaderScrollState() {
  if (!import.meta.client) return
  if (!isHeaderFixed.value) {
    headerScrollProgress.value = 1
    return
  }
  const raw = Math.min(1, Math.max(0, window.scrollY / HEADER_BG_SCROLL_RANGE))
  headerScrollProgress.value = easeOutCubic(raw)
}
const { locale, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const showLanguageMenu = ref(false)
const languageMenuRef = ref<HTMLElement | null>(null)
const currentLocale = computed(() => locale.value)
const availableLocales = ref<{ code: AppLocaleCode; name: string }[]>(
  LOCALE_DEFINITIONS.filter((item) => item.code === 'zh').map(({ code, name }) => ({ code, name }))
)

async function refreshAvailableLocales(force = false) {
  if (force) clearSiteLanguageSettingCache()
  const setting = await fetchSiteLanguageSetting({ force })
  availableLocales.value = getEnabledLocales(setting) as {
    code: AppLocaleCode
    name: string
  }[]
}

function toggleLanguageMenu() {
  showLanguageMenu.value = !showLanguageMenu.value
}

function switchLanguage(localeCode: AppLocaleCode) {
  showLanguageMenu.value = false
  markUserPreferredLocale(localeCode)
  const path = switchLocalePath(localeCode)
  navigateTo(path, { replace: true })
}

function handleClickOutside(event: MouseEvent) {
  if (languageMenuRef.value && !languageMenuRef.value.contains(event.target as Node)) {
    showLanguageMenu.value = false
  }
}

function handleWindowFocus() {
  refreshAvailableLocales(true)
}

function syncLayoutHeaderHeight() {
  if (!import.meta.client || !headerRef.value) return

  const height = Math.ceil(headerRef.value.getBoundingClientRect().height)
  headerHeight.value = Math.max(height, 1)
  document.documentElement.style.setProperty('--layout-header-height', `${headerHeight.value}px`)
}

useResizeObserver(headerRef, () => {
  syncLayoutHeaderHeight()
})

useEventListener(
  import.meta.client ? window : undefined,
  'scroll',
  syncHeaderScrollState,
  { passive: true }
)

watch(
  [showDesktopNav, isLogoLeft, isHeaderFixed, menuItems],
  async () => {
    syncHeaderScrollState()
    await nextTick()
    syncLayoutHeaderHeight()
  },
  { flush: 'post' }
)

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  window.addEventListener('focus', handleWindowFocus)
  refreshAvailableLocales()
  syncHeaderScrollState()
  syncLayoutHeaderHeight()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('focus', handleWindowFocus)

  if (import.meta.client) {
    document.documentElement.style.removeProperty('--layout-header-height')
  }
})
</script>

<style scoped>
.deco-header-surface {
  background-color: color-mix(
    in srgb,
    var(--section-background) calc(var(--header-bg-progress, 1) * 100%),
    transparent
  );
  border-bottom-color: color-mix(
    in srgb,
    var(--header-border-base, #e5e7eb) calc(var(--header-border-progress, 1) * 100%),
    transparent
  );
}

.deco-header-nav-row {
  padding: 0 0 0.15rem;
}
</style>
