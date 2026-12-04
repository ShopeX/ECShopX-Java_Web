<template>
  <nav class="dh-nav" :data-mode="mode" :style="panelStyle" aria-label="primary" @keydown.esc="closeMenu">
    <ul class="dh-nav__list">
      <li
        v-for="item in items"
        :key="item.id"
        class="dh-nav__item"
        :class="{ 'is-active': openId === item.id }"
        data-testid="decoration-header-nav-item"
        @mouseenter="openItem(item.id)"
        @mouseleave="scheduleClose"
        @focusin="openItem(item.id)"
        @focusout="scheduleClose"
      >
        <div class="dh-nav__trigger">
          <NavMenuItem :item="item" />
        </div>

        <Teleport v-if="overlayFixed" to="body">
          <div
            v-if="mode === 'mega' && item.children?.length && openId === item.id"
            class="dh-nav__mega-layer dh-nav__mega-layer--fixed"
            :style="panelStyle"
            @mouseenter="openItem(item.id)"
            @mouseleave="scheduleClose"
            @keydown.esc="closeMenu"
          >
            <div class="dh-nav__mega" :style="panelSurfaceStyle">
              <div class="dh-nav__mega-grid">
                <section
                  v-for="child in item.children"
                  :key="child.id"
                  class="dh-nav__mega-col"
                >
                  <h3 class="dh-nav__mega-heading">
                    <NavMenuItem :item="child" />
                  </h3>
                  <ul v-if="child.children?.length" class="dh-nav__mega-links">
                    <li v-for="grand in child.children" :key="grand.id">
                      <NavMenuItem :item="grand" />
                    </li>
                  </ul>
                </section>
              </div>
            </div>
          </div>
        </Teleport>

        <div
          v-else-if="mode === 'mega' && item.children?.length && openId === item.id"
          class="dh-nav__mega-layer dh-nav__mega-layer--local"
          :style="panelStyle"
          @mouseenter="openItem(item.id)"
          @mouseleave="scheduleClose"
          @keydown.esc="closeMenu"
        >
          <div class="dh-nav__mega" :style="panelSurfaceStyle">
            <div class="dh-nav__mega-grid">
              <section
                v-for="child in item.children"
                :key="child.id"
                class="dh-nav__mega-col"
              >
                <h3 class="dh-nav__mega-heading">
                  <NavMenuItem :item="child" />
                </h3>
                <ul v-if="child.children?.length" class="dh-nav__mega-links">
                  <li v-for="grand in child.children" :key="grand.id">
                    <NavMenuItem :item="grand" />
                  </li>
                </ul>
              </section>
            </div>
          </div>
        </div>

        <div
          v-if="mode === 'dropdown' && item.children?.length"
          class="dh-nav__flyout"
          :class="{ 'is-open': openId === item.id }"
        >
          <ul class="dh-nav__dropdown" :style="panelSurfaceStyle">
            <li v-for="child in item.children" :key="child.id">
              <NavMenuItem :item="child" />
            </li>
          </ul>
        </div>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import NavMenuItem from '~/decoration-engine/components/NavMenuItem.vue'
import type { WebMenuItem } from '~/decoration-engine/components/webMenuTypes'

const props = withDefaults(
  defineProps<{
    items: WebMenuItem[]
    mode: 'dropdown' | 'mega'
    /** Header 为 fixed 时，mega 挂到 body；非 fixed 时挂在导航本地，避免内容顶穿 */
    overlayFixed?: boolean
    /** 展开菜单背景，与 Header 自设背景色一致（始终实色，不跟顶部透明态） */
    panelBackground?: string
    /** 展开菜单文字色，与 Header 自设文字色一致 */
    panelForeground?: string
  }>(),
  {
    overlayFixed: true,
    panelBackground: '#ffffff',
    panelForeground: '#191A1D',
  }
)

/** 展开层始终用不透明实色，避免跟吸顶 Header 顶部透明态混在一起 */
function toOpaqueColor(value: string, fallback: string) {
  const raw = String(value || '').trim()
  if (!raw || raw === 'transparent') return fallback
  const hex8 = /^#([0-9a-fA-F]{8})$/.exec(raw)
  if (hex8) return `#${hex8[1].slice(0, 6)}`
  const rgba = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(
    raw
  )
  if (rgba) {
    const alpha = rgba[4] === undefined ? 1 : Number(rgba[4])
    if (!(alpha > 0.01)) return fallback
    return `rgb(${Math.round(Number(rgba[1]))}, ${Math.round(Number(rgba[2]))}, ${Math.round(Number(rgba[3]))})`
  }
  return raw
}

const opaquePanelBackground = computed(() =>
  toOpaqueColor(props.panelBackground, '#ffffff')
)
const opaquePanelForeground = computed(() =>
  toOpaqueColor(props.panelForeground, '#191A1D')
)

const panelStyle = computed(() => ({
  '--dh-panel-bg': opaquePanelBackground.value,
  '--dh-panel-fg': opaquePanelForeground.value,
}))

const panelSurfaceStyle = computed(() => ({
  ...panelStyle.value,
  backgroundColor: opaquePanelBackground.value,
  color: opaquePanelForeground.value,
  opacity: 1,
}))

const emit = defineEmits<{
  'open-change': [open: boolean]
}>()

const openId = ref<number | null>(null)
let closeTimer: ReturnType<typeof setTimeout> | null = null

function setOpenId(next: number | null) {
  if (openId.value === next) return
  openId.value = next
  emit('open-change', next !== null)
}

function openItem(id: number) {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  const item = props.items.find((item) => item.id === id)
  setOpenId(item?.children?.length ? id : null)
}

function closeMenu() {
  if (closeTimer) clearTimeout(closeTimer)
  closeTimer = null
  setOpenId(null)
}

function scheduleClose() {
  if (closeTimer) clearTimeout(closeTimer)
  closeTimer = setTimeout(() => {
    setOpenId(null)
    closeTimer = null
  }, 140)
}

onMounted(() => window.addEventListener('blur', closeMenu))

onBeforeUnmount(() => {
  window.removeEventListener('blur', closeMenu)
  if (closeTimer) clearTimeout(closeTimer)
  if (openId.value !== null) emit('open-change', false)
})
</script>

<style scoped>
.dh-nav {
  position: relative;
  width: 100%;
}

.dh-nav[data-mode='mega'] .dh-nav__item {
  position: static;
}

.dh-nav__list {
  display: flex;
  flex-wrap: nowrap;
  align-items: stretch;
  justify-content: center;
  gap: clamp(1.5rem, 2.8vw, 3rem);
  margin: 0;
  padding: 0;
  list-style: none;
  overflow: visible;
}

.dh-nav__item {
  position: relative;
  flex: 0 0 auto;
}

.dh-nav__trigger {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  padding: 0 0.1rem;
  color: inherit;
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0.01em;
  line-height: 1;
  white-space: nowrap;
  opacity: 0.68;
  transition:
    opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    letter-spacing 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.dh-nav__trigger::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0.45rem;
  height: 1.5px;
  background: currentColor;
  opacity: 0.95;
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.dh-nav__item:hover .dh-nav__trigger {
  opacity: 1;
  letter-spacing: 0.035em;
}

.dh-nav__item:hover .dh-nav__trigger::after {
  transform: scaleX(1);
}

.dh-nav__item.is-active .dh-nav__trigger,
.dh-nav__item:has(.dh-nav__trigger :deep(a.router-link-active)) .dh-nav__trigger,
.dh-nav__item:has(.dh-nav__trigger :deep(a.router-link-exact-active)) .dh-nav__trigger {
  opacity: 1;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.dh-nav__item.is-active .dh-nav__trigger :deep(a),
.dh-nav__item.is-active .dh-nav__trigger :deep(span),
.dh-nav__item:has(.dh-nav__trigger :deep(a.router-link-active)) .dh-nav__trigger :deep(a),
.dh-nav__item:has(.dh-nav__trigger :deep(a.router-link-exact-active)) .dh-nav__trigger :deep(a) {
  font-weight: 700;
}

.dh-nav__item.is-active .dh-nav__trigger::after,
.dh-nav__item:has(.dh-nav__trigger :deep(a.router-link-active)) .dh-nav__trigger::after,
.dh-nav__item:has(.dh-nav__trigger :deep(a.router-link-exact-active)) .dh-nav__trigger::after {
  height: 2px;
  opacity: 1;
  transform: scaleX(1);
  animation: dh-nav-line 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.dh-nav__trigger :deep(a),
.dh-nav__trigger :deep(span) {
  color: inherit;
  text-decoration: none;
}

@keyframes dh-nav-line {
  0% {
    transform: scaleX(0);
    opacity: 0;
  }
  55% {
    transform: scaleX(1.08);
    opacity: 1;
  }
  100% {
    transform: scaleX(1);
    opacity: 1;
  }
}

.dh-nav__flyout {
  position: absolute;
  top: 100%;
  left: 50%;
  z-index: 80;
  min-width: 12rem;
  padding-top: 0;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transform: translate(-50%, -6px);
  transition:
    opacity 0.18s ease,
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    visibility 0.18s;
}

.dh-nav__flyout.is-open {
  pointer-events: auto;
  opacity: 1;
  visibility: visible;
  transform: translate(-50%, 0);
}

.dh-nav__dropdown {
  margin: 0;
  padding: 0.45rem;
  list-style: none;
  background-color: var(--dh-panel-bg, #fff);
  color: var(--dh-panel-fg, #191a1d);
  opacity: 1;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.1);
}

.dh-nav__dropdown li {
  margin: 0;
}

.dh-nav__dropdown :deep(a),
.dh-nav__dropdown :deep(span) {
  position: relative;
  display: block;
  padding: 0.7rem 1.1rem 0.7rem 1.2rem;
  border-radius: 4px;
  color: color-mix(in srgb, var(--dh-panel-fg, #191a1d) 72%, transparent);
  font-size: 14px;
  font-weight: 400;
  text-decoration: none;
  transition:
    color 0.2s ease,
    background-color 0.2s ease,
    padding-left 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.dh-nav__dropdown :deep(a::before),
.dh-nav__dropdown li > :deep(span::before) {
  content: '';
  position: absolute;
  left: 0.45rem;
  top: 50%;
  width: 3px;
  height: 0;
  border-radius: 999px;
  background: var(--dh-panel-fg, #191a1d);
  transform: translateY(-50%);
  transition: height 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.dh-nav__dropdown :deep(a:hover),
.dh-nav__dropdown :deep(a.router-link-active),
.dh-nav__dropdown :deep(a.router-link-exact-active) {
  color: var(--dh-panel-fg, #191a1d);
  background: color-mix(in srgb, var(--dh-panel-fg, #191a1d) 8%, transparent);
  padding-left: 1.35rem;
}
.dh-nav__dropdown :deep(a:hover::before),
.dh-nav__dropdown :deep(a.router-link-active::before),
.dh-nav__dropdown :deep(a.router-link-exact-active::before) {
  height: 1rem;
}

.dh-nav__mega-layer {
  left: 0;
  right: 0;
  z-index: 90;
}

.dh-nav__mega-layer--fixed {
  position: fixed;
  top: var(--layout-header-height, 72px);
}

.dh-nav__mega-layer--local {
  position: absolute;
  top: 100%;
  left: 50%;
  width: 100vw;
  transform: translateX(-50%);
}

.dh-nav__mega {
  /* Animate content, leaving the local layer's translateX centering intact. */
  animation: dh-nav-mega-in 0.28s cubic-bezier(0.22, 1, 0.36, 1);
  background-color: var(--dh-panel-bg, #fff);
  color: var(--dh-panel-fg, #191a1d);
  opacity: 1;
  border-bottom: 1px solid color-mix(in srgb, var(--dh-panel-fg, #191a1d) 8%, transparent);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.06);
}

.dh-nav__mega-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 2.25rem 3rem;
  width: min(1120px, calc(100% - 48px));
  margin: 0 auto;
  padding: 2.25rem 0 2.5rem;
}

.dh-nav__mega-heading {
  margin: 0 0 1rem;
  color: var(--dh-panel-fg, #191a1d);
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.02em;
  line-height: 1.4;
}

.dh-nav__mega-heading :deep(a),
.dh-nav__mega-heading :deep(span) {
  position: relative;
  color: inherit;
  text-decoration: none;
  transition: opacity 0.2s ease;
}

.dh-nav__mega-heading :deep(a::after) {
  content: '';
  position: absolute;
  left: 0;
  bottom: -2px;
  width: 100%;
  height: 1px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.dh-nav__mega-heading :deep(a:hover::after),
.dh-nav__mega-heading :deep(a.router-link-active::after) {
  transform: scaleX(1);
}

.dh-nav__mega-links {
  margin: 0;
  padding: 0;
  list-style: none;
}

.dh-nav__mega-links li + li {
  margin-top: 0.35rem;
}

.dh-nav__mega-links :deep(a),
.dh-nav__mega-links :deep(span) {
  display: inline-flex;
  align-items: center;
  min-height: 1.7rem;
  color: color-mix(in srgb, var(--dh-panel-fg, #191a1d) 65%, transparent);
  font-size: 13px;
  font-weight: 400;
  text-decoration: none;
  border-radius: 4px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease,
    padding 0.18s ease;
}

.dh-nav__mega-links :deep(a:hover),
.dh-nav__mega-links :deep(a.router-link-active),
.dh-nav__mega-links :deep(a.router-link-exact-active) {
  color: var(--dh-panel-fg, #191a1d);
  background: color-mix(in srgb, var(--dh-panel-fg, #191a1d) 8%, transparent);
  padding: 0 0.45rem;
}

@keyframes dh-nav-mega-in {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1100px) {
  .dh-nav__mega-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .dh-nav__mega-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (prefers-reduced-motion: reduce) {
  .dh-nav__trigger,
  .dh-nav__trigger::after,
  .dh-nav__flyout,
  .dh-nav__mega-layer,
  .dh-nav__mega,
  .dh-nav__dropdown :deep(a),
  .dh-nav__mega-heading :deep(a::after),
  .dh-nav__mega-links :deep(a) {
    transition: none !important;
    animation: none !important;
  }
}
</style>
