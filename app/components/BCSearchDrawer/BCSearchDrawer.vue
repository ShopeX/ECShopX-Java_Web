<template>
  <div class="bg-white flex flex-col p-8 h-full w-full" data-testid="search-drawer">
    <div class="flex items-center justify-between px-0 py-4">
      <button
        class="w-6 h-6 flex items-center justify-center"
        data-testid="search-drawer-close"
        @click="handleClose"
      >
        <UIcon name="i-heroicons-x-mark" class="w-6 h-6 text-[#191a1d]" />
      </button>
    </div>

    <div class="flex flex-col gap-8 overflow-auto pb-0 pt-4 px-0 flex-1">
      <div class="flex gap-2 items-center pb-[17px] border-b border-[#e5e7eb]">
        <button class="w-5 h-5 flex items-center justify-center" type="button">
          <UIcon name="i-heroicons-magnifying-glass" class="w-5 h-5 text-[#191a1d]" />
        </button>
        <input
          ref="inputRef"
          v-model="keyword"
          type="text"
          :placeholder="t('e11aa0ec.2470ef')"
          class="flex-1 text-sm text-[#99a1af] outline-none border-none bg-transparent"
          data-testid="search-input"
          @keydown.enter="handleSearch"
        />
        <button
          v-if="keyword"
          type="button"
          class="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600"
          data-testid="search-clear"
          @click="keyword = ''"
        >
          <UIcon name="i-heroicons-x-circle" class="w-5 h-5" />
        </button>
      </div>

      <div class="flex flex-col gap-[50px]">
        <div data-testid="history-keywords-section">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-base font-medium text-[#191a1d] leading-6">
              {{ t('18b55d98.1acc8e') }}
            </h2>
            <button
              v-if="historyKeywords.length > 0"
              type="button"
              class="text-sm text-[#909399] hover:text-gray-600"
              data-testid="clear-history"
              @click="clearHistory"
            >
              {{ t('18b55d98.92ddd8') }}
            </button>
          </div>
          <div class="relative">
            <div
              ref="historyListRef"
              class="flex flex-wrap gap-4 content-start"
              :class="{ 'overflow-hidden': !historyExpanded, 'pr-11': historyCanExpand }"
              :style="!historyExpanded ? { maxHeight: `${TWO_ROW_HEIGHT}px` } : undefined"
              data-testid="history-keywords-list"
            >
              <button
                v-for="item in historyKeywords"
                :key="item"
                type="button"
                class="inline-flex h-9 items-center justify-center px-3 text-[13px] text-[rgba(0,0,0,0.8)] bg-white border-[0.5px] border-[rgba(0,0,0,0.1)] hover:bg-gray-50"
                data-testid="history-keyword-tag"
                @click="handleHistoryClick(item)"
              >
                {{ item }}
              </button>
              <p v-if="historyKeywords.length === 0" class="text-sm text-gray-400">
                {{ t('18b55d98.005414') }}
              </p>
            </div>
            <button
              v-if="historyCanExpand"
              type="button"
              class="absolute right-0 bottom-0 inline-flex h-9 w-9 items-center justify-center bg-white border-[0.5px] border-[rgba(0,0,0,0.1)] hover:bg-gray-50"
              data-testid="expand-history"
              @click="historyExpanded = !historyExpanded"
            >
              <UIcon
                name="i-heroicons-chevron-down"
                class="w-5 h-5 text-[rgba(0,0,0,0.8)] transition-transform"
                :class="{ 'rotate-180': historyExpanded }"
              />
            </button>
          </div>
        </div>

        <div v-if="hotwords.length > 0" data-testid="hot-keywords-section">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-base font-medium text-[#191a1d] leading-6">
              {{ t('18b55d98.c5d14b') }}
            </h2>
            <button
              type="button"
              class="w-5 h-5 flex items-center justify-center text-[#909399] hover:text-gray-600 disabled:opacity-50"
              data-testid="refresh-hotwords"
              :disabled="hotwordsLoading"
              @click="loadHotwords"
            >
              <UIcon
                name="i-heroicons-arrow-path"
                class="w-5 h-5"
                :class="{ 'animate-spin': hotwordsLoading }"
              />
            </button>
          </div>
          <div
            class="flex flex-wrap gap-4 overflow-hidden content-start"
            :style="{ maxHeight: `${TWO_ROW_HEIGHT}px` }"
            data-testid="hot-keywords-list"
          >
            <button
              v-for="item in hotwords"
              :key="item.id"
              type="button"
              class="inline-flex h-9 items-center justify-center gap-0.5 px-3 text-[13px] border-[0.5px] border-[rgba(0,0,0,0.1)] max-w-full hover:opacity-90"
              data-testid="hot-keyword-tag"
              :style="{
                color:
                  item.type === 'image' ? 'rgba(0,0,0,0.8)' : item.text_color || 'rgba(0,0,0,0.8)',
                backgroundColor:
                  item.type === 'image' ? '#ffffff' : item.background_color || '#ffffff',
              }"
              @click="handleHotwordClick(item)"
            >
              <template v-if="item.type === 'image' && item.image_url">
                <img
                  :src="item.image_url"
                  :alt="item.content"
                  class="h-[18px] w-auto max-w-[120px] object-contain"
                />
              </template>
              <template v-else>
                <img
                  v-if="item.icon_url"
                  :src="item.icon_url"
                  alt=""
                  class="h-[18px] w-[18px] object-contain shrink-0"
                />
                <span class="truncate">{{ item.content }}</span>
              </template>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { searchHotwordApiClient } from '~/infrastructure/http/clients'
import { useSearchHistory } from '~/composables/useSearchHistory'
import {
  limitSearchHotwords,
  resolveHotwordClickAction,
  type SearchHotwordItem,
} from '~/utils/searchHotword'

defineOptions({
  name: 'BCSearchDrawer',
})

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
  }>(),
  { modelValue: false }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  search: [keyword: string]
  navigate: [href: string]
  close: []
}>()

/** 两行：h-9(36) * 2 + gap-4(16) = 88 */
const TWO_ROW_HEIGHT = 88

const { t } = useI18n()
const localePath = useLocalePath()
const { historyKeywords, addHistory, clearHistory } = useSearchHistory()

const keyword = ref('')
const inputRef = ref<HTMLInputElement | null>(null)
const historyListRef = ref<HTMLElement | null>(null)
const historyExpanded = ref(false)
const historyCanExpand = ref(false)
const hotwords = ref<SearchHotwordItem[]>([])
const hotwordsLoading = ref(false)

async function loadHotwords() {
  hotwordsLoading.value = true
  try {
    const res = await searchHotwordApiClient.getHotwords({ channel: 'pc' })
    const list = (res?.list ?? res?.data?.list ?? []) as SearchHotwordItem[]
    hotwords.value = limitSearchHotwords(list)
  } catch {
    hotwords.value = []
  } finally {
    hotwordsLoading.value = false
  }
}

function checkHistoryExpand() {
  const el = historyListRef.value
  historyCanExpand.value = !!el && el.scrollHeight > TWO_ROW_HEIGHT + 1
}

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    historyExpanded.value = false
    void loadHotwords()
    nextTick(() => {
      inputRef.value?.focus()
      checkHistoryExpand()
    })
  },
  { immediate: true }
)

watch(
  () => historyKeywords.value.length,
  () => {
    historyExpanded.value = false
    nextTick(() => checkHistoryExpand())
  }
)

function handleClose() {
  emit('close')
  emit('update:modelValue', false)
}

function handleSearch() {
  const value = keyword.value.trim()
  if (!value) return
  addHistory(value)
  emit('search', value)
  handleClose()
}

function handleHistoryClick(tag: string) {
  keyword.value = tag
  addHistory(tag)
  emit('search', tag)
  handleClose()
}

function handleHotwordClick(item: SearchHotwordItem) {
  const action = resolveHotwordClickAction(item, localePath)
  if (action.type === 'navigate') {
    if (item.content?.trim()) addHistory(item.content.trim())
    emit('navigate', action.href)
    handleClose()
    return
  }
  const tag = action.keyword.trim()
  if (!tag) return
  keyword.value = tag
  addHistory(tag)
  emit('search', tag)
  handleClose()
}
</script>
