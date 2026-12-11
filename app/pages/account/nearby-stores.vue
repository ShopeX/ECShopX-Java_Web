<template>
  <div class="min-h-screen bg-white" data-testid="account-nearby-stores-page">
    <div class="sticky top-0 z-10 shrink-0 lg:hidden">
      <AccountH5FilterBar
        v-model="showMobileMenu"
        :title="t('8b2de97c.81b37c')"
        :active-key="activeMenu"
        :menu-items="menuItems"
      />
    </div>

    <div class="relative w-full lg:flex lg:justify-center lg:px-[128px] lg:py-[32px]">
      <div
        class="relative flex min-h-px min-w-px flex-[1_0_0] items-start gap-0 lg:gap-[64px] lg:min-h-[calc(100vh-var(--layout-header-height,68px)-64px)]"
      >
        <div
          class="hidden w-64 shrink-0 lg:block lg:self-start lg:sticky lg:top-[var(--layout-header-height,68px)]"
        >
          <AccountMenu v-model="activeMenu" @logout="handleLogout" />
        </div>

        <div class="relative min-w-0 flex-[1_0_0]">
          <div class="w-full bg-white px-4 py-4 lg:px-0 lg:py-0">
            <div
              class="mb-4 hidden min-h-[88px] items-center justify-between gap-4 lg:flex"
            >
              <h2 class="text-[24px] font-medium leading-[32px] text-[#191a1d]">
                {{ t('8b2de97c.81b37c') }}
              </h2>
              <p
                v-if="showLocationAuthHint"
                class="max-w-[320px] text-right text-[14px] leading-5 text-[#9ca3af]"
                data-testid="nearby-stores-location-auth-hint"
              >
                {{ t('94b8ee71.c4d901') }}
                <button
                  type="button"
                  class="text-[#191a1d] underline underline-offset-2 disabled:cursor-wait disabled:opacity-60"
                  :disabled="authorizingLocation"
                  data-testid="nearby-stores-location-authorize"
                  @click="handleAuthorizeLocation"
                >
                  {{
                    authorizingLocation
                      ? t('94b8ee71.locationRequesting')
                      : t('94b8ee71.c4d902')
                  }}
                </button>
              </p>
            </div>

            <div
              v-if="showLocationAuthHint"
              class="mb-3 rounded-lg border border-[#eef2f7] bg-[#f9fafb] px-3 py-2.5 text-[12px] leading-5 text-[#6b7280] lg:hidden"
            >
              {{ t('94b8ee71.c4d901') }}
              <button
                type="button"
                class="ml-1 font-medium text-[#191a1d] underline underline-offset-2 disabled:opacity-60"
                :disabled="authorizingLocation"
                data-testid="nearby-stores-location-authorize-mobile"
                @click="handleAuthorizeLocation"
              >
                {{
                  authorizingLocation
                    ? t('94b8ee71.locationRequesting')
                    : t('94b8ee71.c4d902')
                }}
              </button>
            </div>

            <form
              class="mb-3 flex h-[44px] items-center gap-3 rounded-lg border border-[#e5e7eb] bg-[#f9fafb] px-4 lg:mb-4 lg:rounded-none lg:bg-white"
              data-testid="nearby-stores-filter"
              @submit.prevent="handleSearchSubmit"
            >
              <input
                v-model="searchInput"
                type="search"
                class="min-w-0 flex-1 bg-transparent text-[14px] text-[#191a1d] outline-none placeholder:text-[#9ca3af]"
                :placeholder="t('94b8ee71.1f68ea')"
                data-testid="nearby-stores-search-input"
              />
              <button
                type="submit"
                class="flex h-8 w-8 shrink-0 items-center justify-center text-[#364153]"
                :aria-label="t('94b8ee71.1f68ea')"
              >
                <UIcon name="i-heroicons-magnifying-glass" class="h-5 w-5" />
              </button>
            </form>

            <div
              class="mb-4 grid grid-cols-2 gap-2 lg:mb-6 lg:flex lg:gap-3"
              data-testid="nearby-stores-region-filter"
            >
              <NearbyStoreFilterDropdown
                v-model="categorySelectValue"
                :placeholder="t('94b8ee71.e2a801')"
                :options="categorySelectOptions"
                :clear-label="t('94b8ee71.clearSelection')"
                test-id="nearby-stores-category-select"
                clear-test-id="nearby-stores-category-clear"
                @change="handleCategoryChange"
              />
              <div
                class="relative flex h-[40px] min-w-0 flex-1 items-center rounded-lg border border-[#e5e7eb] bg-[#f9fafb] lg:w-[200px] lg:flex-none lg:rounded-none lg:bg-white"
              >
                <button
                  type="button"
                  class="flex min-w-0 flex-1 items-center pl-3 text-left"
                  :class="hasRegionSelection ? 'pr-1' : 'pr-3'"
                  data-testid="nearby-stores-region-trigger"
                  @click="showRegionModal = true"
                >
                  <span class="truncate text-[14px] text-[#364153]">{{ regionButtonLabel }}</span>
                </button>
                <button
                  v-if="hasRegionSelection"
                  type="button"
                  class="flex h-8 w-8 shrink-0 items-center justify-center text-[#9ca3af] transition-colors hover:text-[#364153]"
                  :aria-label="t('94b8ee71.clearSelection')"
                  data-testid="nearby-stores-region-clear"
                  @click.stop="clearRegionSelection"
                >
                  <UIcon name="i-heroicons-x-mark" class="h-4 w-4" />
                </button>
                <UIcon
                  name="i-heroicons-chevron-down"
                  class="pointer-events-none mr-3 h-4 w-4 shrink-0 text-[#9ca3af]"
                />
              </div>
            </div>

            <div
              v-if="(loading || !hasLoaded) && stores.length === 0 && !errorMessage"
              class="border-t border-[#e5e7eb]"
            >
              <div
                v-for="index in 3"
                :key="index"
                class="border-b border-[#e5e7eb] py-6"
              >
                <USkeleton class="h-5 w-48" />
                <USkeleton class="mt-3 h-4 w-full max-w-md" />
                <USkeleton class="mt-2 h-4 w-full max-w-sm" />
              </div>
            </div>

            <div
              v-else-if="errorMessage"
              class="flex min-h-[240px] flex-col items-center justify-center gap-3 text-[14px] text-[#6b7280]"
              data-testid="nearby-stores-error"
            >
              <p>{{ t(errorMessage) }}</p>
              <button
                type="button"
                class="border border-[#0a0a0a] px-6 py-2 text-[14px] text-[#191a1d]"
                @click="refresh"
              >
                {{ t('c8abcbfa.4b9c32') }}
              </button>
            </div>

            <div
              v-else-if="isEmpty"
              class="flex min-h-[240px] items-center justify-center text-center text-[14px] text-[#6b7280]"
              data-testid="nearby-stores-empty"
            >
              {{ t('ee3264ed.9e6a2d') }}
            </div>

            <div
              v-else
              class="border-t border-[#e5e7eb] lg:border-t"
              data-testid="nearby-stores-list"
            >
              <article
                v-for="store in stores"
                :key="store.distributor_id"
                class="border-b border-[#e5e7eb] py-4 lg:py-6"
                :data-testid="`nearby-store-card-${store.distributor_id}`"
              >
                <div
                  class="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-8"
                >
                  <div class="min-w-0 flex-1 space-y-2 lg:space-y-3">
                    <div class="flex items-start justify-between gap-3">
                      <div class="flex min-w-0 flex-wrap items-center gap-2">
                        <h3
                          class="text-[15px] font-medium leading-[22px] text-[#191a1d] lg:text-[18px] lg:leading-6"
                        >
                          {{ store.store_name }}
                        </h3>
                        <span
                          v-if="store.isBinddingShop"
                          class="inline-block shrink-0 bg-[#191a1d] px-2 py-[2px] text-[11px] text-white lg:text-[12px]"
                          data-testid="nearby-store-bindding-tag"
                        >
                          {{ t('94b8ee71.0a5774') }}
                        </span>
                        <span
                          v-else-if="resolveStoreCategoryName(store)"
                          class="inline-block shrink-0 rounded border border-[#e5e7eb] px-2 py-[1px] text-[11px] text-[#4a5565] lg:text-[12px]"
                        >
                          {{ resolveStoreCategoryName(store) }}
                        </span>
                      </div>
                      <span
                        v-if="storeDistanceLabel(store)"
                        class="shrink-0 rounded-full bg-[#f3f4f6] px-2 py-0.5 text-[11px] leading-4 text-[#6b7280]"
                      >
                        {{ storeDistanceLabel(store) }}
                      </span>
                    </div>

                    <p
                      v-if="store.hour"
                      class="text-[13px] leading-5 text-[#4a5565] lg:text-[14px]"
                    >
                      {{ t('94b8ee71.cc3307') }}{{ store.hour }}
                    </p>

                    <p
                      v-if="store.store_address"
                      class="flex items-start gap-2 text-[13px] leading-5 text-[#4a5565] lg:text-[14px]"
                    >
                      <UIcon
                        name="i-heroicons-map-pin"
                        class="mt-0.5 h-4 w-4 shrink-0 text-[#9ca3af]"
                      />
                      <span class="line-clamp-2">{{ store.store_address }}</span>
                    </p>

                    <p
                      v-if="store.show_mobile === '1' && store.mobile"
                      class="flex items-center gap-2 text-[13px] leading-5 text-[#4a5565] lg:text-[14px]"
                    >
                      <UIcon name="i-heroicons-phone" class="h-4 w-4 shrink-0 text-[#9ca3af]" />
                      <a
                        :href="`tel:${store.mobile}`"
                        class="text-[#191a1d] hover:underline"
                        :data-testid="`nearby-store-phone-${store.distributor_id}`"
                      >
                        {{ store.mobile }}
                      </a>
                    </p>
                  </div>

                  <div
                    class="flex w-full flex-row items-stretch gap-3 lg:w-auto lg:flex-col lg:items-end lg:gap-4"
                  >
                    <button
                      v-if="canShowNearbyStoreConsult(store)"
                      type="button"
                      class="flex h-10 flex-1 items-center justify-center gap-1.5 border border-[#191a1d] text-[14px] font-medium text-[#191a1d] transition-colors active:bg-[#f9fafb] lg:h-auto lg:w-auto lg:flex-none lg:border-0 lg:p-0 lg:font-normal lg:hover:opacity-70"
                      :data-testid="`nearby-store-consult-${store.distributor_id}`"
                      @click="handleConsult(store)"
                    >
                      <UIcon
                        name="i-heroicons-chat-bubble-left-right"
                        class="h-4 w-4 text-[#364153]"
                      />
                      {{ t('94b8ee71.a74ccc') }}
                    </button>
                    <a
                      :href="store.lat && store.lng ? getNavigationUrl(store) : undefined"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="flex h-10 flex-1 items-center justify-center gap-1.5 border border-[#191a1d] text-[14px] font-medium text-[#191a1d] transition-colors active:bg-[#f9fafb] lg:h-auto lg:w-auto lg:flex-none lg:border-0 lg:p-0 lg:font-normal lg:hover:opacity-70"
                      :class="!store.lat || !store.lng ? 'pointer-events-none opacity-40' : ''"
                      :data-testid="`nearby-store-nav-${store.distributor_id}`"
                      @click="handleNavigationClick($event, store)"
                    >
                      <UIcon
                        name="i-heroicons-building-storefront"
                        class="h-4 w-4 text-[#364153]"
                      />
                      {{ t('94b8ee71.f113f1') }}
                    </a>
                  </div>
                </div>
              </article>

              <!-- 触底自动加载哨兵 + 手动加载兜底 -->
              <div ref="sentinelRef" class="h-1 w-full" />
              <div
                v-if="hasMore"
                class="flex justify-center"
                data-testid="nearby-stores-load-more"
              >
                <button
                  type="button"
                  class="border border-[#e5e7eb] px-8 py-2 text-[14px] text-[#364153] disabled:opacity-50"
                  :disabled="loadingMore"
                  @click="loadMore"
                >
                  {{ loadingMore ? t('9e61c248.8a6f0f') : t('96a0d248.772815') }}
                </button>
              </div>
              <p v-else-if="stores.length > 0" class="py-2 text-center text-[12px] text-[#9ca3af]">
                {{ t('94b8ee71.387fa1') }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <UModal v-model:open="showRegionModal" :title="t('94b8ee71.regionPanelTitle')">
      <template #body>
        <div class="flex flex-col gap-3 py-1">
          <select
            v-model="provinceCode"
            class="h-[40px] w-full border border-[#e5e7eb] bg-white px-3 text-[14px] text-[#364153] outline-none"
            data-testid="nearby-stores-province-select"
            @change="onRegionProvinceChange"
          >
            <option value="">{{ t('94b8ee71.19a4c5') }}</option>
            <option v-for="item in provinceOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
          <select
            v-model="cityCode"
            class="h-[40px] w-full border border-[#e5e7eb] bg-white px-3 text-[14px] text-[#364153] outline-none"
            :disabled="!provinceCode"
            data-testid="nearby-stores-city-select"
            @change="onRegionCityChange"
          >
            <option value="">{{ t('94b8ee71.0c1085') }}</option>
            <option v-for="item in cityOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
          <select
            v-model="districtCode"
            class="h-[40px] w-full border border-[#e5e7eb] bg-white px-3 text-[14px] text-[#364153] outline-none"
            :disabled="!cityCode"
            data-testid="nearby-stores-district-select"
          >
            <option value="">{{ t('94b8ee71.ccb908') }}</option>
            <option v-for="item in districtOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
          <p
            v-if="locationDenied"
            class="text-[12px] leading-4 text-[#9ca3af]"
            data-testid="nearby-stores-location-denied"
          >
            {{ t('94b8ee71.094680') }}
          </p>
          <div class="mt-2 flex w-full gap-3">
            <button
              v-if="hasRegionSelection"
              type="button"
              class="h-[40px] flex-1 border border-[#e5e7eb] text-[14px] text-[#364153]"
              data-testid="nearby-stores-region-clear-modal"
              @click="clearRegionSelection"
            >
              {{ t('94b8ee71.clearSelection') }}
            </button>
            <button
              type="button"
              class="h-[40px] flex-1 bg-[#191a1d] text-[14px] text-white"
              data-testid="nearby-stores-region-confirm"
              @click="handleRegionConfirm"
            >
              {{ t('3e6ed17a.38cf16') }}
            </button>
          </div>
        </div>
      </template>
    </UModal>

    <UModal v-model:open="showConsultModal" :title="consultModalTitle">
      <template #body>
        <div class="flex flex-col items-center gap-3 py-2">
          <img
            v-if="consultQrcodeUrl"
            :src="consultQrcodeUrl"
            :alt="consultModalTitle"
            class="h-[200px] w-[200px] object-contain"
            data-testid="nearby-stores-consult-qrcode"
          />
          <div
            v-if="consultType === '2' && consultStore?.salesperson_name"
            class="flex items-center gap-2"
          >
            <img
              v-if="consultStore?.salesperson_avatar"
              :src="consultStore.salesperson_avatar"
              :alt="consultStore.salesperson_name"
              class="h-8 w-8 rounded-full object-cover"
            />
            <span class="text-[14px] text-[#191a1d]">{{ consultStore.salesperson_name }}</span>
          </div>
          <p class="text-center text-[12px] text-[#9ca3af]">{{ t('94b8ee71.d788b7') }}</p>
        </div>
      </template>
    </UModal>

  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AccountMenu from './components/AccountMenu.vue'
import AccountH5FilterBar from './components/AccountH5FilterBar.vue'
import NearbyStoreFilterDropdown from './components/NearbyStoreFilterDropdown.vue'
import type { INearbyStoreItem, IStoreCategory } from '~/infrastructure/http/clients'
import {
  useNearbyStores,
  type NearbyStoresGeolocationResult,
} from '~/composables/useNearbyStores'
import { useRegion } from '~/composables/useRegion'
import { useToastMessage } from '~/composables/useToastMessage'
import { formatNearbyStoreDistance } from '~/utils/formatNearbyStoreDistance'
import {
  canShowNearbyStoreConsult,
  resolveNearbyStoreConsultMode,
  resolveNearbyStoreConsultQrcodeUrl,
} from '~/utils/nearbyStoreConsult'

definePageMeta({
  layout: 'default',
})

const { t } = useI18n()
const localePath = useLocalePath()
const toast = useToastMessage()

const {
  stores,
  categoryList,
  loading,
  loadingMore,
  hasLoaded,
  errorMessage,
  keyword,
  selectedCategoryId,
  locationDenied,
  hasMore,
  isEmpty,
  loadMore,
  refresh,
  loadCategoryList,
  requestGeolocation,
  setRegion,
} = useNearbyStores()

const activeMenu = ref('nearbyStores')
const showMobileMenu = ref(false)
const searchInput = ref('')
const categorySelectValue = ref('')
const provinceCode = ref('')
const cityCode = ref('')
const districtCode = ref('')
const sentinelRef = ref<HTMLElement | null>(null)
const showRegionModal = ref(false)
const showConsultModal = ref(false)
const consultType = ref<'1' | '2' | null>(null)
const consultStore = ref<INearbyStoreItem | null>(null)
const authorizingLocation = ref(false)
/** 地区弹窗点「确定」后为 true，避免未确认关闭时误保留草稿 */
let regionModalConfirmed = false
const regionModalSnapshot = { province: '', city: '', district: '' }

const { loadRegionData, getProvinces, getCities, getDistricts } = useRegion()

const provinceOptions = computed(() => getProvinces())
const cityOptions = computed(() =>
  provinceCode.value ? getCities(provinceCode.value) : []
)
const districtOptions = computed(() =>
  provinceCode.value && cityCode.value ? getDistricts(provinceCode.value, cityCode.value) : []
)

const categorySelectOptions = computed(() =>
  categoryList.value.map((item) => ({
    value: String(item.category_id),
    label: item.category_name,
  }))
)

const consultModalTitle = computed(() =>
  consultType.value === '2' ? t('94b8ee71.24c603') : t('94b8ee71.5514fd')
)

const consultQrcodeUrl = computed(() => {
  const store = consultStore.value
  if (!store) return ''
  return resolveNearbyStoreConsultQrcodeUrl(store)
})

const regionButtonLabel = computed(() => {
  const parts: string[] = []
  const province = provinceOptions.value.find((item) => item.value === provinceCode.value)
  const city = cityOptions.value.find((item) => item.value === cityCode.value)
  const district = districtOptions.value.find((item) => item.value === districtCode.value)
  if (province?.label) parts.push(province.label)
  if (city?.label) parts.push(city.label)
  if (district?.label) parts.push(district.label)
  return parts.length ? parts.join(' / ') : t('94b8ee71.b8c412')
})

const hasRegionSelection = computed(
  () => Boolean(provinceCode.value || cityCode.value || districtCode.value)
)

const showLocationAuthHint = computed(() => locationDenied.value)

function storeDistanceLabel(store: INearbyStoreItem) {
  return formatNearbyStoreDistance(store.distance)
}

function resolveStoreCategoryName(store: INearbyStoreItem): string {
  const direct = store.category_name ?? store.distributor_category_name
  if (direct) return String(direct)

  const categoryId = store.distributor_category_id
  if (categoryId == null || categoryId === '') return ''

  const matched = categoryList.value.find(
    (item: IStoreCategory) => String(item.category_id) === String(categoryId)
  )
  return matched?.category_name || ''
}

function resolveLocationFailureMessage(result: Extract<NearbyStoresGeolocationResult, { ok: false }>) {
  if (result.reason === 'denied') {
    return t('94b8ee71.locationDeniedGuide')
  }
  if (result.reason === 'timeout') {
    return t('94b8ee71.locationTimeout')
  }
  if (result.reason === 'unsupported') {
    return t('94b8ee71.locationUnsupported')
  }
  return t('94b8ee71.locationFailed')
}

async function handleAuthorizeLocation() {
  if (authorizingLocation.value) return

  authorizingLocation.value = true
  try {
    const result = await requestGeolocation()
    if (result.ok) {
      toast.show(t('94b8ee71.locationGranted'))
      refresh()
      return
    }
    toast.show(resolveLocationFailureMessage(result))
  } finally {
    authorizingLocation.value = false
  }
}

const menuItems = computed(() => {
  const items = [
    { key: 'profile', label: t('96a0d248.4f7a2a'), path: localePath('/account') },
    { key: 'orders', label: t('de8076e6.a73872'), path: localePath('/account/orders') },
    {
      key: 'aftersales',
      label: t('110ad121.056891'),
      path: localePath('/account/aftersales'),
    },
    { key: 'coupons', label: t('ee3264ed.2f3635'), path: localePath('/account/coupons') },
    { key: 'favorites', label: t('8b2de97c.975ff6'), path: localePath('/account/favorites') },
    {
      key: 'nearbyStores',
      label: t('8b2de97c.81b37c'),
      path: localePath('/account/nearby-stores'),
    },
    { key: 'address', label: t('ee3264ed.748ea9'), path: localePath('/account/address') },
    {
      key: 'registrations',
      label: t('registration.myRegistrations'),
      path: localePath('/account/registrations'),
    },
    { key: 'reviews', label: t('8b2de97c.b3bf09'), path: localePath('/account/reviews') },
  ]
  return items
})

/** 搜索提交：同步关键词并回到第一页 */
function handleSearchSubmit() {
  keyword.value = searchInput.value.trim()
  refresh()
}

/** 门店分类切换 */
function handleCategoryChange() {
  selectedCategoryId.value = categorySelectValue.value || null
  refresh()
}

/** 同步省市区标签到查询参数并刷新列表 */
function syncRegionAndRefresh() {
  const province = provinceOptions.value.find((item) => item.value === provinceCode.value)
  const city = cityOptions.value.find((item) => item.value === cityCode.value)
  const district = districtOptions.value.find((item) => item.value === districtCode.value)
  setRegion(
    provinceCode.value ? province?.label || '' : '',
    cityCode.value ? city?.label || '' : '',
    districtCode.value ? district?.label || '' : ''
  )
  refresh()
}

function onRegionProvinceChange() {
  cityCode.value = ''
  districtCode.value = ''
}

function onRegionCityChange() {
  districtCode.value = ''
}

function handleRegionConfirm() {
  regionModalConfirmed = true
  syncRegionAndRefresh()
  showRegionModal.value = false
}

/** 清除省市区筛选并重新查询 */
function clearRegionSelection() {
  regionModalConfirmed = true
  provinceCode.value = ''
  cityCode.value = ''
  districtCode.value = ''
  setRegion('', '', '')
  refresh()
  showRegionModal.value = false
}

/** 导航：Web 端用高德地标页代替小程序 openLocation */
function getNavigationUrl(store: INearbyStoreItem) {
  const position = `${store.lng},${store.lat}`
  const name = encodeURIComponent(store.store_name || '')
  return `https://uri.amap.com/marker?position=${position}&name=${name}&src=ecshopx-web`
}

function handleNavigationClick(event: MouseEvent, store: INearbyStoreItem) {
  if (!store.lat || !store.lng) {
    event.preventDefault()
  }
}

/** 联系导购：与小程序 nearby-list 一致，按 show_salesperson 开关展示门店/导购二维码 */
function handleConsult(store: INearbyStoreItem) {
  const mode = resolveNearbyStoreConsultMode(store)
  if (!mode || !resolveNearbyStoreConsultQrcodeUrl(store)) return
  consultType.value = mode
  consultStore.value = store
  showConsultModal.value = true
}

function handleLogout() {
  console.log('用户已退出登录')
}

let intersectionObserver: IntersectionObserver | null = null

function bindSentinelObserver() {
  intersectionObserver?.disconnect()
  intersectionObserver = null

  if (typeof IntersectionObserver === 'undefined' || !sentinelRef.value) {
    return
  }

  intersectionObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        loadMore()
      }
    },
    { rootMargin: '200px' }
  )
  intersectionObserver.observe(sentinelRef.value)
}

watch(sentinelRef, (element) => {
  if (element) {
    bindSentinelObserver()
  }
})

watch(showRegionModal, (open) => {
  if (open) {
    regionModalConfirmed = false
    regionModalSnapshot.province = provinceCode.value
    regionModalSnapshot.city = cityCode.value
    regionModalSnapshot.district = districtCode.value
    return
  }

  if (!regionModalConfirmed) {
    provinceCode.value = regionModalSnapshot.province
    cityCode.value = regionModalSnapshot.city
    districtCode.value = regionModalSnapshot.district
  }
  regionModalConfirmed = false
})

onMounted(async () => {
  loadCategoryList()

  await requestGeolocation()
  await refresh()

  void loadRegionData().catch((error) => {
    console.error('加载省市区数据失败:', error)
  })
})

onBeforeUnmount(() => {
  intersectionObserver?.disconnect()
})

watch(
  () => searchInput.value,
  (value) => {
    if (value === '' && keyword.value) {
      keyword.value = ''
      refresh()
    }
  }
)
</script>
