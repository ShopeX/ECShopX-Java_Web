<template>
  <div class="min-h-screen bg-white" data-testid="account-deposit-consumption-page">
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
                :to="localePath('/account/balance')"
                class="text-[#191a1d] hover:underline"
              >
                我的余额
              </NuxtLink>
              <span class="text-[#8f99aa]">&nbsp;/&nbsp;消费记录</span>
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
              <p class="text-[14px] text-[#4a5565]">暂无消费记录</p>
            </div>

            <div v-else class="border border-[#f5f5f5]" data-testid="deposit-consume-orders">
              <NuxtLink
                v-for="item in list"
                :key="item.orderId"
                :to="localePath(`/account/orders/${item.orderId}`)"
                class="flex items-center justify-between p-4 hover:bg-[#fafafa]"
                data-testid="deposit-consume-order-item"
              >
                <div class="flex flex-col gap-1.5">
                  <span class="text-[16px] font-semibold text-[#1a1d20]">
                    {{ item.title }}
                  </span>
                  <span class="text-[12px] text-[#8e9196]">
                    订单号 {{ item.orderId }} · {{ item.payTime }}
                  </span>
                  <span class="text-[12px] text-[#4a5565]">
                    {{ item.itemNum }} 件 · {{ item.status }}
                  </span>
                </div>
                <div class="shrink-0 text-right">
                  <div class="text-[16px] font-semibold text-[#1a1d20]">
                    -¥{{ item.totalFeeYuan }}
                  </div>
                  <div class="mt-1 text-[12px] text-primary-500">查看订单</div>
                </div>
              </NuxtLink>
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
      <AccountH5FilterBar title="个人中心 / 消费记录" :active-key="activeMenu" />
      <main class="flex flex-1 flex-col gap-4 px-4 py-4">
        <div v-if="blocked" class="border border-[#e5e5e5] px-4 py-12 text-center">
          <p class="text-[16px] font-medium text-[#191a1d]">会员储值暂未开放</p>
        </div>
        <template v-else>
          <div v-if="loadError" class="py-10 text-center">
            <p class="text-[14px] text-[#4a5565]">记录加载失败</p>
            <button type="button" class="mt-4 border px-5 py-2 text-[14px]" @click="reload">
              重试
            </button>
          </div>
          <div
            v-else-if="!list.length && !loading"
            class="py-16 text-center text-[14px] text-[#4a5565]"
          >
            暂无消费记录
          </div>
          <div v-else class="flex flex-col divide-y divide-[#f5f5f5]">
            <NuxtLink
              v-for="item in list"
              :key="item.orderId"
              :to="localePath(`/account/orders/${item.orderId}`)"
              class="flex items-center justify-between py-4"
            >
              <div class="flex flex-col gap-1.5">
                <span class="text-[16px] font-semibold text-[#1a1d20]">{{ item.title }}</span>
                <span class="text-[12px] text-[#8e9196]">{{ item.payTime }}</span>
              </div>
              <span class="text-[16px] font-semibold text-[#1a1d20]">-¥{{ item.totalFeeYuan }}</span>
            </NuxtLink>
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
import { computed, onMounted, ref } from 'vue'
import AccountH5FilterBar from '../components/AccountH5FilterBar.vue'
import AccountMenu from '../components/AccountMenu.vue'
import { loadDepositAvailability } from '~/composables/useMemberDeposit'
import {
  depositApiClient,
  type IDepositConsumeOrderItem,
} from '~/infrastructure/http/clients/DepositApiClient'

definePageMeta({ layout: 'default' })

interface ViewItem {
  orderId: string
  title: string
  totalFeeYuan: string
  itemNum: number
  payTime: string
  status: string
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

function mapItem(item: IDepositConsumeOrderItem): ViewItem {
  return {
    orderId: String(item.order_id ?? ''),
    title: String(item.title ?? '余额支付订单').trim() || '余额支付订单',
    totalFeeYuan: String(item.total_fee_yuan ?? '0.00'),
    itemNum: Number(item.item_num ?? 0) || 0,
    payTime: String(item.pay_time ?? '--'),
    status: String(item.order_status ?? ''),
  }
}

async function fetchList(nextPage: number, append = false) {
  loading.value = true
  loadError.value = false
  try {
    const response = await depositApiClient.getConsumeOrders(nextPage, pageSize)
    const payload = (response as any)?.data ?? response ?? {}
    const rows = Array.isArray(payload.list) ? payload.list : []
    const mapped = rows.map(mapItem).filter((item: ViewItem) => item.orderId)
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

onMounted(bootstrap)
</script>
