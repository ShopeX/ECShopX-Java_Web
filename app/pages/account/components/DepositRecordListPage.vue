<template>
  <div class="min-h-screen bg-white" :data-testid="rootTestId">
    <div
      class="hidden content-stretch items-start justify-center px-[128px] py-[32px] relative shrink-0 w-full md:flex"
    >
      <div
        class="content-stretch flex flex-[1_0_0] gap-[64px] items-start min-h-px min-w-px relative lg:min-h-[calc(100vh-var(--layout-header-height,68px)-64px)]"
      >
        <aside class="w-64 shrink-0 lg:sticky lg:top-[var(--layout-header-height,68px)]">
          <AccountMenu v-model="activeMenu" @logout="handleLogout" />
        </aside>

        <main class="min-w-0 flex-1">
          <div class="mb-8 flex items-center justify-between">
            <div class="flex items-center text-[16px] font-medium leading-6">
              <NuxtLink
                :to="localePath(backPath)"
                class="text-[#191a1d] hover:underline"
              >
                {{ backLabel }}
              </NuxtLink>
              <span class="text-[#8f99aa]">&nbsp;/&nbsp;{{ title }}</span>
            </div>
            <span class="text-[14px] text-[#8f99aa]">共 {{ total }} 条</span>
          </div>

          <div
            v-if="blocked"
            class="border border-[#e5e5e5] px-6 py-16 text-center"
            data-testid="deposit-closed-notice"
          >
            <p class="text-[16px] font-medium text-[#191a1d]">会员储值暂未开放</p>
            <NuxtLink
              :to="localePath('/account')"
              class="mt-6 inline-flex bg-[#0f0f10] px-8 py-3 text-[14px] text-white"
            >
              返回个人中心
            </NuxtLink>
          </div>

          <div v-else>
            <div
              v-if="loadError"
              class="border border-[#e5e5e5] px-6 py-12 text-center"
              data-testid="deposit-list-error"
            >
              <p class="text-[14px] text-[#4a5565]">记录加载失败</p>
              <button
                type="button"
                class="mt-4 border border-[#0f0f10] px-6 py-2 text-[14px]"
                @click="reload"
              >
                重试
              </button>
            </div>

            <div
              v-else-if="loading && !list.length"
              class="py-16 text-center text-[14px] text-[#4a5565]"
            >
              加载中...
            </div>

            <div
              v-else-if="!list.length"
              class="border border-[#e5e5e5] px-6 py-16 text-center"
              data-testid="deposit-list-empty"
            >
              <p class="text-[14px] text-[#4a5565]">{{ emptyText }}</p>
            </div>

            <div v-else class="border border-[#f5f5f5]" data-testid="deposit-list">
              <div
                v-for="item in list"
                :key="item.id"
                class="flex items-center justify-between p-4"
                data-testid="deposit-list-item"
              >
                <div class="flex flex-col gap-1.5">
                  <div class="flex items-center gap-[5px]">
                    <span class="text-[16px] font-semibold text-[#1a1d20]">
                      {{ item.amountLabel }}
                    </span>
                    <span
                      v-if="item.typeTag"
                      class="rounded px-2 py-1 text-[10px] leading-none"
                      :class="typeTagClass(item.typeTag)"
                    >
                      {{ item.typeTag }}
                    </span>
                  </div>
                  <span class="text-[12px] text-[#8e9196]">{{ item.timeLabel }}</span>
                  <span v-if="item.detail" class="text-[12px] text-[#4a5565]">{{
                    item.detail
                  }}</span>
                </div>
                <div
                  v-if="item.statusTag"
                  class="shrink-0 text-[12px]"
                  :class="statusTextClass(item.statusTag)"
                >
                  {{ item.statusTag }}
                </div>
              </div>
            </div>

            <div
              v-if="totalPages > 1"
              class="mt-6 flex items-center justify-end gap-2"
              data-testid="deposit-list-pagination"
            >
              <button
                type="button"
                class="h-8 border border-[#e5e7eb] px-3 text-[14px] disabled:opacity-40"
                :disabled="page <= 1 || loading"
                @click="goPage(page - 1)"
              >
                上一页
              </button>
              <span class="text-[14px] text-[#4a5565]">{{ page }} / {{ totalPages }}</span>
              <button
                type="button"
                class="h-8 border border-[#e5e7eb] px-3 text-[14px] disabled:opacity-40"
                :disabled="page >= totalPages || loading"
                @click="goPage(page + 1)"
              >
                下一页
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>

    <div class="flex min-h-screen flex-col md:hidden">
      <AccountH5FilterBar :title="`个人中心 / ${title}`" :active-key="activeMenu" />
      <main class="flex flex-1 flex-col gap-4 px-4 py-4">
        <div
          v-if="blocked"
          class="border border-[#e5e5e5] px-4 py-12 text-center"
        >
          <p class="text-[16px] font-medium text-[#191a1d]">会员储值暂未开放</p>
        </div>
        <template v-else>
          <div v-if="loadError" class="py-10 text-center">
            <p class="text-[14px] text-[#4a5565]">记录加载失败</p>
            <button type="button" class="mt-4 border px-5 py-2 text-[14px]" @click="reload">
              重试
            </button>
          </div>
          <div v-else-if="!list.length && !loading" class="py-16 text-center text-[14px] text-[#4a5565]">
            {{ emptyText }}
          </div>
          <div v-else class="flex flex-col divide-y divide-[#f5f5f5]">
            <div
              v-for="item in list"
              :key="item.id"
              class="flex items-center justify-between py-4"
            >
              <div class="flex flex-col gap-1.5">
                <div class="flex items-center gap-[5px]">
                  <span class="text-[16px] font-semibold text-[#1a1d20]">{{
                    item.amountLabel
                  }}</span>
                  <span
                    v-if="item.typeTag"
                    class="rounded px-2 py-1 text-[10px] leading-none"
                    :class="typeTagClass(item.typeTag)"
                  >{{ item.typeTag }}</span>
                </div>
                <span class="text-[12px] text-[#8e9196]">{{ item.timeLabel }}</span>
              </div>
              <div
                v-if="item.statusTag"
                class="shrink-0 text-[12px]"
                :class="statusTextClass(item.statusTag)"
              >
                {{ item.statusTag }}
              </div>
            </div>
          </div>
          <button
            v-if="page < totalPages"
            type="button"
            class="border border-[#e5e7eb] py-3 text-[14px]"
            :disabled="loading"
            @click="goPage(page + 1)"
          >
            {{ loading ? '加载中...' : '加载更多' }}
          </button>
        </template>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AccountH5FilterBar from './AccountH5FilterBar.vue'
import AccountMenu from './AccountMenu.vue'
import { loadDepositAvailability } from '~/composables/useMemberDeposit'
import { formatFenToYuan, resolveDepositStatusLabel } from '~/utils/memberDeposit'
import {
  depositApiClient,
  type DepositOutinType,
  type IDepositListItem,
} from '~/infrastructure/http/clients/DepositApiClient'

const props = defineProps<{
  title: string
  outinType: DepositOutinType
  backPath: string
  backLabel: string
  emptyText: string
  rootTestId: string
  /** income 列表展示充值/赠送标签 */
  showIncomeTag?: boolean
}>()

interface ViewItem {
  id: string
  amountLabel: string
  timeLabel: string
  detail: string
  typeTag: string
  statusTag: string
}

const localePath = useLocalePath()
const activeMenu = ref('profile')
const blocked = ref(false)
const loading = ref(false)
const loadError = ref(false)
const list = ref<ViewItem[]>([])
const page = ref(1)
const pageSize = 20
const total = ref(0)

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))

function formatTime(value: unknown): string {
  const raw = Number(value)
  if (!Number.isFinite(raw) || raw <= 0) return String(value ?? '--')
  const ms = raw < 1e12 ? raw * 1000 : raw
  const date = new Date(ms)
  if (Number.isNaN(date.getTime())) return String(value ?? '--')
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function typeTagClass(tag: string): string {
  if (tag === '赠送') return 'bg-[#fff7ed] text-[#f97316]'
  return 'bg-[#f5f5f5] text-[#1a1d20]'
}

function statusTextClass(status: string): string {
  if (status === '失败') return 'text-[#ef4444]'
  if (status === '处理中' || status === '待支付') return 'text-primary-500'
  return 'text-[#8e9196]'
}

function resolveTypeTag(item: IDepositListItem): string {
  if (!props.showIncomeTag) return ''
  const tradeType = String(item.tradeType ?? item.trade_type ?? '').toLowerCase()
  if (tradeType.includes('gift') || tradeType.includes('赠')) return '赠送'
  if (tradeType.includes('recharge') || tradeType.includes('充')) return '充值'
  const methodLabel = String(item.recharge_method_label ?? '').trim()
  return methodLabel || '充值'
}

function mapItem(item: IDepositListItem, index: number): ViewItem {
  const fen = Number(item.money ?? 0)
  const yuan = formatFenToYuan(Math.abs(fen))
  const amountLabel = props.outinType === 'outcome' ? `-${yuan}` : `¥${yuan}`
  return {
    id: String(item.depositTradeId ?? item.id ?? `${page.value}-${index}`),
    amountLabel,
    timeLabel: formatTime(item.timeStart ?? item.time_start ?? item.created_at),
    detail: String(item.detail ?? ''),
    typeTag: resolveTypeTag(item),
    statusTag: resolveDepositStatusLabel(item.status),
  }
}

async function fetchList(nextPage: number, append = false) {
  loading.value = true
  loadError.value = false
  try {
    const response = await depositApiClient.getDepositList({
      outin_type: props.outinType,
      page: nextPage,
      pageSize,
    })
    const payload = (response as any)?.data ?? response ?? {}
    const rows = Array.isArray(payload.list) ? payload.list : []
    const mapped = rows.map(mapItem)
    list.value = append ? [...list.value, ...mapped] : mapped
    total.value = Number(payload.total_count ?? mapped.length) || 0
    page.value = nextPage
  } catch {
    loadError.value = true
    if (!append) list.value = []
  } finally {
    loading.value = false
  }
}

async function bootstrap() {
  const { enabled } = await loadDepositAvailability()
  if (!enabled) {
    blocked.value = true
    return
  }
  blocked.value = false
  await fetchList(1)
}

function reload() {
  fetchList(1)
}

function goPage(next: number) {
  if (next < 1 || next > totalPages.value || loading.value) return
  const isMobile = import.meta.client && window.innerWidth < 768
  fetchList(next, isMobile && next > page.value)
}

function handleLogout() {
  console.log('用户已退出登录')
}

watch(
  () => props.outinType,
  () => {
    bootstrap()
  }
)

onMounted(bootstrap)
</script>
