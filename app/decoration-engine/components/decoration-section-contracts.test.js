import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const cwd = process.cwd()

const read = (relativePath) => readFileSync(path.resolve(cwd, relativePath), 'utf8')

test('Carousel section follows decoration plan contract', () => {
  const source = read('app/decoration-engine/components/sections/Carousel.vue')

  assert.match(source, /block_order/)
  assert.match(source, /interval/)
  assert.match(source, /showDots/)
  assert.match(source, /showArrows/)
  assert.match(source, /data-block-id/)
  assert.match(source, /data-section-id/)
  assert.match(source, /focusBlock/)
  assert.match(source, /DecorationBlockHost/)
  assert.match(source, /resolveDecorationLink/)
  assert.match(source, /linkType/)
  assert.match(source, /8cac7342\.cc2e46/)
})

test('Carousel can sync active slide colors to header theme', () => {
  const source = read('app/decoration-engine/components/sections/Carousel.vue')
  const schema = read('app/decoration-engine/schema/decoration-schema.json')
  const themeSync = read('app/decoration-engine/composables/useDecorationHeaderThemeSync.ts')
  const header = read('app/decoration-engine/components/sections/DecorationHeaderSection.vue')

  assert.match(source, /syncHeaderTheme|sync_header_theme/)
  assert.match(source, /headerTextColor|header_text_color/)
  assert.doesNotMatch(source, /headerBackgroundColor|header_background_color/)
  assert.match(source, /claimOrUpdateHeaderTheme|publishActiveHeaderTheme/)
  assert.match(themeSync, /claimOrUpdateHeaderTheme/)
  assert.match(header, /headerThemeOverride/)
  assert.match(header, /useSyncedCarouselTheme|HEADER_THEME_SYNC_SCROLL_LIMIT/)
  assert.match(schema, /"sync_header_theme"/)
  assert.doesNotMatch(schema, /"header_background_color"/)
  assert.match(schema, /"header_text_color"/)
})

test('Carousel autoplay never starts during server rendering', () => {
  const source = read('app/decoration-engine/components/sections/Carousel.vue')

  assert.match(
    source,
    /const startAutoplay = \(\) => \{[\s\S]*if \(!import\.meta\.client\) \{[\s\S]*return[\s\S]*\}[\s\S]*setInterval/
  )
})

test('ThumbHeroCarousel section follows decoration plan contract', () => {
  const source = read('app/decoration-engine/components/sections/ThumbHeroCarousel.vue')
  const registry = read('app/plugins/decoration-registry.ts')

  assert.match(source, /thumb-hero-carousel/)
  assert.match(source, /thumb-hero-slide/)
  assert.match(source, /block_order/)
  assert.match(source, /groupedRails/)
  assert.match(source, /groupId|group_id/)
  assert.match(source, /thumb-hero-group-label/)
  assert.match(source, /__ungrouped__/)
  assert.match(source, /overlay_color|overlayColor/)
  assert.match(source, /active_color|activeColor/)
  assert.match(source, /content_layout|contentLayout/)
  assert.match(source, /copyLayoutClass/)
  assert.match(source, /max-w-\[520px\]|max-w-\[560px\]/)
  assert.doesNotMatch(source, /requestUpdateBlockSettings|onContentDragStart/)
  assert.match(source, /enable_auto_play|autoplay/)
  assert.match(source, /interval/)
  assert.match(source, /DecorationBlockHost/)
  assert.match(source, /focusBlock/)
  assert.match(source, /resolveDecorationLink/)
  assert.match(source, /import\.meta\.client/)
  assert.match(source, /8cac7342\.cc2e46/)
  assert.match(registry, /ThumbHeroCarousel/)
  assert.match(registry, /'thumb-hero-carousel'/)
})

test('ThumbHeroCarousel autoplay never starts during server rendering', () => {
  const source = read('app/decoration-engine/components/sections/ThumbHeroCarousel.vue')

  assert.match(
    source,
    /const startAutoplay = \(\) => \{[\s\S]*if \(!import\.meta\.client\) \{[\s\S]*return[\s\S]*\}[\s\S]*setInterval/
  )
})


test('LogoMarquee section follows decoration plan contract', () => {
  const source = read('app/decoration-engine/components/sections/LogoMarquee.vue')
  const registry = read('app/plugins/decoration-registry.ts')
  const schema = read('app/decoration-engine/schema/decoration-schema.json')
  assert.match(source, /logo-marquee/)
  assert.match(source, /logo-item/)
  assert.match(source, /DecorationBlockHost/)
  assert.match(source, /enable_auto_play|autoplay/)
  assert.match(source, /image_height|imageHeight/)
  assert.match(source, /scroll_speed|scrollSpeed/)
  assert.match(source, /scroll_animation|scrollAnimation/)
  assert.match(source, /alternate|double|marqueeRows/)
  assert.match(schema, /"logo-marquee"/)
  assert.match(schema, /"image_height"/)
  assert.match(schema, /"scroll_speed"/)
  assert.match(schema, /"scroll_animation"/)
  assert.match(schema, /"alternate"/)
  assert.match(schema, /"double"/)
  assert.match(registry, /LogoMarquee/)
})

test('ImageHotspot section follows decoration plan contract', () => {
  const source = read('app/decoration-engine/components/sections/ImageHotspot.vue')

  assert.match(source, /block_order/)
  assert.match(source, /shape/)
  assert.match(source, /circle/)
  assert.match(source, /rect/)
  assert.match(source, /label/)
  assert.match(source, /:block-id=/)
  assert.match(source, /:section-id=/)
  assert.match(source, /DecorationBlockHost/)
  assert.match(source, /44646d39\.9bb1a6/)
})

test('ProductShelf section follows decoration plan contract', () => {
  const source = read('app/decoration-engine/components/sections/ProductShelf.vue')

  assert.match(source, /displayMode/)
  assert.match(source, /categoryId/)
  assert.match(source, /itemIds/)
  assert.match(source, /useAsyncData/)
  assert.match(source, /BCProductCard/)
  assert.match(source, /showPrice/)
  assert.match(source, /showAddCart/)
  assert.match(source, /grid-cols-/)
  assert.match(source, /c40a02ee\.c5c5f2|c40a02ee\.8bb820/)
})

test('ProductTabShelf section follows decoration plan contract', () => {
  const source = read('app/decoration-engine/components/sections/ProductTabShelf.vue')
  const registry = read('app/plugins/decoration-registry.ts')

  assert.match(source, /product-tab-shelf/)
  assert.match(source, /product-tab/)
  assert.match(source, /DecorationBlockHost/)
  assert.match(source, /focusBlock/)
  assert.match(source, /itemApiClient/)
  assert.match(source, /ProductTransformer/)
  assert.match(source, /product-lineup__hover/)
  assert.match(source, /product-lineup-tab/)
  assert.match(source, /header_layout|headerLayout/)
  assert.match(source, /is-split|is-stack|is-align-center/)
  assert.match(source, /scrollByPage/)
  assert.match(source, /product_snapshots/)
  assert.match(registry, /ProductTabShelf/)
  assert.match(registry, /'product-tab-shelf'/)
  assert.doesNotMatch(registry, /ProductLineup|'product-lineup'/)
})

test('ProductTabShelf keeps products in decoration product_ids order', () => {
  const source = read('app/decoration-engine/components/sections/ProductTabShelf.vue')

  assert.match(source, /sortProductsByTabOrder/)
  assert.match(source, /productOrderMap/)
  assert.match(source, /String\(product\.itemId\)/)
  assert.match(source, /tab\.productIds/)
  assert.match(source, /unwrapBatchItems/)
  assert.match(source, /product_snapshots/)
  assert.match(source, /sortProductsByTabOrder\(/)
  assert.match(source, /ProductTransformer\.toModelList\(validBatchItems\)/)
})

test('DecorationFooterSection uses single-column mobile layout and desktop spans', () => {
  const source = read('app/decoration-engine/components/sections/DecorationFooterSection.vue')

  assert.match(source, /grid-cols-1/)
  assert.match(source, /md:grid-cols-12/)
  assert.match(source, /md:col-span-12/)
  assert.match(source, /md:col-span-6/)
})

test('DecorationHeaderSection keeps the locale switcher from the default header', () => {
  const source = read('app/decoration-engine/components/sections/DecorationHeaderSection.vue')

  assert.match(source, /sticky_header_type|isHeaderFixed/)
  assert.match(source, /fixed top-0 left-0 right-0 z-50/)
  assert.match(source, /relative z-50 w-full/)
  assert.doesNotMatch(source, /decoration-header-spacer/)
  assert.match(source, /headerBgProgress|isHeaderScrolled/)
  assert.match(source, /--header-bg-progress|color-mix/)
  assert.match(source, /background_color|text_color|headerColors/)
  assert.match(source, /scrollY/)
  assert.match(source, /show_line_separator/)
  assert.match(source, /--layout-header-height/)
  assert.match(source, /enable_language_selector/)
  assert.match(source, /LOCALE_DEFINITIONS/)
  assert.match(source, /useSwitchLocalePath/)
  assert.match(source, /markUserPreferredLocale\(localeCode\)|setPreferredLocale\(localeCode\)/)
  assert.match(source, /navigateTo\(path,\s*\{\s*replace:\s*true\s*\}\)/)
  assert.match(source, /i-heroicons-globe-alt/)
  assert.match(source, /switchLanguage/)
})
test('DecorationHeaderSection supports desktop menu type drawer/dropdown/mega', () => {
  const source = read('app/decoration-engine/components/sections/DecorationHeaderSection.vue')
  const nav = read('app/decoration-engine/components/sections/DecorationHeaderDesktopNav.vue')
  const schema = read('app/decoration-engine/schema/decoration-schema.json')

  assert.match(source, /menu_type_desktop|menuTypeDesktop/)
  assert.match(source, /drawer/)
  assert.match(source, /dropdown/)
  assert.match(source, /mega/)
  assert.match(source, /useWebMenu|resolveWebMenuRequestValue/)
  assert.match(source, /md:flex|md:block/)
  assert.doesNotMatch(source, /lg:flex|lg:block|lg:hidden/)
  assert.match(source, /panel-background|panelBackground/)
  assert.match(source, /onDesktopNavOpenChange|isDesktopNavOpen/)
  assert.match(nav, /panelBackground|panelForeground|--dh-panel-bg/)
  assert.match(nav, /toOpaqueColor|panelSurfaceStyle/)
  assert.match(nav, /open-change/)
  assert.doesNotMatch(nav, /--dh-nav-progress/)
  assert.match(schema, /"menu_type_desktop"/)
  assert.match(schema, /"mega"/)
})

test('layout routes decoration header user action through the active locale', () => {
  const source = read('app/layouts/default.vue')

  assert.match(source, /const localePath = useLocalePath\(\)/)
  assert.match(source, /router\.push\(localePath\('\/account'\)\)/)
  assert.doesNotMatch(source, /router\.push\('\/account'\)/)
})
